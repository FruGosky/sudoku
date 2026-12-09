import { getAuthSnapshot } from '@/cloud/auth/session';
import {
	type UpsertDailyScoreInput,
	type UpsertDailyScoreResult,
	upsertRemoteDailyScore,
} from '@/cloud/dailyRemote';
import {
	fetchGlobalLeaderboard,
	upsertRemotePersonalBest,
} from '@/cloud/leaderboardRemote';
import {
	fetchRemoteMatchHistory,
	insertRemoteMatch,
} from '@/cloud/matchHistoryRemote';
import {
	clearAccountBestScore,
	refreshAccountBestScore,
} from '@/cloud/accountBestScore';
import {
	clearUserLeaderboardEntriesCache,
	invalidateUserLeaderboardEntries,
	refreshUserLeaderboardEntries,
} from '@/cloud/userLeaderboardEntriesStore';
import { clearUserMatchHistoryCache } from '@/cloud/userMatchHistoryStore';
import { accountNeedsPrivacyAcceptance } from '@/cloud/profileStore';
import {
	clearAccountProfile,
	getAccountProfile,
	patchAccountProfile,
	refreshAccountProfile,
} from '@/cloud/profileStore';
import {
	readGlobalLeaderboardCache,
	writeGlobalLeaderboardCache,
} from '@/cloud/globalLeaderboardCache';
import { isSupabaseConfigured } from '@/cloud/env';
import {
	dequeuePending,
	enqueuePending,
	pendingQueueSize,
	type PendingOp,
} from '@/cloud/sync/pendingQueue';
import { patchSyncStatus } from '@/cloud/sync/syncStatus';
import {
	localStorageMatchHistoryAdapter,
	patchMatchHistoryEntry,
	replaceMatchHistoryEntries,
} from '@matchHistory/localStorageAdapter';
import { sortMatchHistoryEntries } from '@matchHistory/sortEntries';
import type { UpsertPersonalBestInput } from '@leaderboard/types';
import type { AppendMatchInput } from '@matchHistory/types';
import type { LeaderboardEntry } from '@leaderboard/types';
import type { MatchHistoryEntry } from '@matchHistory/types';

function patchMatchHistoryServerId(
	clientId: string,
	serverId: string,
): void {
	patchMatchHistoryEntry(clientId, { serverId });
}

let authMergeDoneForUser: string | null = null;
let authChangeInFlight: Promise<void> | null = null;

function isOnline(): boolean {
	return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

function hasSession(): boolean {
	const { user } = getAuthSnapshot();
	return user !== null;
}

async function runPendingQueue(): Promise<void> {
	if (!hasSession() || !isOnline()) {
		patchSyncStatus({ pendingCount: pendingQueueSize() });
		return;
	}

	patchSyncStatus({ syncing: true, lastError: null });
	let op: PendingOp | null;
	while ((op = dequeuePending()) !== null) {
		if (op.type === 'leaderboard') {
			const ok = await upsertRemotePersonalBest(op.input);
			if (ok === null) {
				enqueuePending(op);
				break;
			}
		} else if (op.type === 'daily') {
			const ok = await upsertRemoteDailyScore(op.input);
			if (ok === null) {
				enqueuePending(op);
				break;
			}
		} else {
			const serverId = await insertRemoteMatch(op.input, op.clientId);
			if (serverId === null) {
				enqueuePending(op);
				break;
			}
			patchMatchHistoryServerId(op.clientId, serverId);
		}
	}
	patchSyncStatus({
		syncing: false,
		pendingCount: pendingQueueSize(),
	});
}

function mergeKey(entry: MatchHistoryEntry): string {
	return `${entry.finishedAt}|${entry.gameVariant}|${entry.difficulty}|${entry.outcome}`;
}

async function mergeLocalMatchHistoryWithRemote(): Promise<Set<string>> {
	const remote = await fetchRemoteMatchHistory();
	const syncedClientIds = new Set(remote.map((entry) => entry.id));
	const local = localStorageMatchHistoryAdapter.list();
	const byKey = new Map<string, MatchHistoryEntry>();
	for (const entry of [...remote, ...local]) {
		byKey.set(mergeKey(entry), entry);
	}
	const merged = sortMatchHistoryEntries([...byKey.values()]);
	replaceMatchHistoryEntries(merged);
	return syncedClientIds;
}

async function runOnAuthChange(): Promise<void> {
	if (!isSupabaseConfigured()) return;
	const { user, ready } = getAuthSnapshot();
	if (!ready) return;

	if (!user) {
		authMergeDoneForUser = null;
		patchSyncStatus({ pendingCount: pendingQueueSize() });
		clearAccountProfile();
		clearAccountBestScore();
		clearUserLeaderboardEntriesCache();
		clearUserMatchHistoryCache();
		return;
	}

	if (authMergeDoneForUser !== user.id) {
		patchSyncStatus({ syncing: true, lastError: null });
		try {
			await refreshAccountProfile({ force: true });
			if (accountNeedsPrivacyAcceptance()) {
				patchSyncStatus({
					syncing: false,
					pendingCount: pendingQueueSize(),
				});
				return;
			}
			authMergeDoneForUser = user.id;
			if (isOnline()) {
				await refreshUserLeaderboardEntries(user.id, { force: true });
				const syncedClientIds = await mergeLocalMatchHistoryWithRemote();
				const localOnly = localStorageMatchHistoryAdapter.list();
				for (const entry of localOnly) {
					if (syncedClientIds.has(entry.id)) continue;
					await cloudSync.queueMatchSync(
						{
							playerName: entry.playerName,
							gameVariant: entry.gameVariant,
							difficulty: entry.difficulty,
							outcome: entry.outcome,
							elapsedMs: entry.elapsedMs,
							solvedCount: entry.solvedCount,
							score: entry.score,
							finishedAt: entry.finishedAt,
						},
						entry.id,
					);
				}
				await cloudSync.refreshGlobalLeaderboard();
				await refreshAccountBestScore();
			}
		} catch (err) {
			patchSyncStatus({
				lastError:
					err instanceof Error ? err.message : 'Sign-in sync failed',
			});
		} finally {
			await runPendingQueue();
		}
	} else {
		await runPendingQueue();
	}
}

export const cloudSync = {
	async onAuthChange(): Promise<void> {
		if (authChangeInFlight) return authChangeInFlight;
		authChangeInFlight = runOnAuthChange().finally(() => {
			authChangeInFlight = null;
		});
		return authChangeInFlight;
	},

	async refreshGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
		if (!isSupabaseConfigured()) return readGlobalLeaderboardCache();
		if (!isOnline()) return readGlobalLeaderboardCache();
		const entries = await fetchGlobalLeaderboard();
		writeGlobalLeaderboardCache(entries);
		return entries;
	},

	getCachedGlobalLeaderboard() {
		return readGlobalLeaderboardCache();
	},

	async queueLeaderboardUpsert(input: UpsertPersonalBestInput): Promise<void> {
		if (!isSupabaseConfigured() || !hasSession()) return;
		if (accountNeedsPrivacyAcceptance()) return;
		if (!isOnline()) {
			enqueuePending({ type: 'leaderboard', input });
			patchSyncStatus({ pendingCount: pendingQueueSize() });
			return;
		}
		patchSyncStatus({ syncing: true, lastError: null });
		const result = await upsertRemotePersonalBest(input);
		if (result === null) {
			enqueuePending({ type: 'leaderboard', input });
			patchSyncStatus({
				syncing: false,
				pendingCount: pendingQueueSize(),
				lastError: 'Could not save score to cloud',
			});
			return;
		}
		const sessionUserId = getAuthSnapshot().user?.id;
		if (sessionUserId) {
			invalidateUserLeaderboardEntries(sessionUserId);
		}
		await this.refreshGlobalLeaderboard();
		await refreshAccountBestScore();
		patchSyncStatus({ syncing: false, pendingCount: pendingQueueSize() });
	},

	async queueDailyScore(
		input: UpsertDailyScoreInput,
	): Promise<UpsertDailyScoreResult | null> {
		if (!isSupabaseConfigured() || !hasSession()) return null;
		if (accountNeedsPrivacyAcceptance()) return null;
		if (!isOnline()) {
			enqueuePending({ type: 'daily', input });
			patchSyncStatus({ pendingCount: pendingQueueSize() });
			return null;
		}
		patchSyncStatus({ syncing: true, lastError: null });
		const result = await upsertRemoteDailyScore(input);
		if (result === null) {
			enqueuePending({ type: 'daily', input });
			patchSyncStatus({
				syncing: false,
				pendingCount: pendingQueueSize(),
				lastError: 'Could not save daily score',
			});
			return null;
		}
		const profile = getAccountProfile();
		if (profile) {
			patchAccountProfile({
				...profile,
				dailies_played: result.dailiesPlayed,
			});
		}
		patchSyncStatus({ syncing: false, pendingCount: pendingQueueSize() });
		return result;
	},

	async queueMatchSync(
		input: AppendMatchInput,
		clientId: string,
	): Promise<void> {
		if (!isSupabaseConfigured() || !hasSession()) return;
		if (accountNeedsPrivacyAcceptance()) return;
		if (!isOnline()) {
			enqueuePending({ type: 'match', input, clientId });
			patchSyncStatus({ pendingCount: pendingQueueSize() });
			return;
		}
		const serverId = await insertRemoteMatch(input, clientId);
		if (serverId === null) {
			enqueuePending({ type: 'match', input, clientId });
			patchSyncStatus({
				pendingCount: pendingQueueSize(),
				lastError: 'Could not sync match history',
			});
			return;
		}
		patchMatchHistoryServerId(clientId, serverId);
	},

	async flushWhenOnline(): Promise<void> {
		if (!isOnline()) return;
		await runPendingQueue();
		await this.refreshGlobalLeaderboard();
		await refreshAccountBestScore();
	},
};

if (typeof window !== 'undefined') {
	window.addEventListener('online', () => {
		void cloudSync.flushWhenOnline();
	});
}