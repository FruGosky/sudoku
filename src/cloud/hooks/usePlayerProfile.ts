import {
	resolveProfileAvatarUrl,
	resolvePublicProfileAvatarUrl,
} from '@/cloud/avatar/resolveAvatarUrl';
import { useAuth } from '@/cloud/auth/useAuth';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { fetchDailiesPlayedStandingRank } from '@/cloud/dailyRemote';
import { fetchPublicProfile, type PublicProfile } from '@/cloud/profiles';
import { fetchProfileStaffRole } from '@/cloud/profileStaffRole';
import {
	resolveProfileStaffRole,
	type AdminUserRole,
} from '@/admin/adminUserRole';
import { cloudSync } from '@/cloud/sync/cloudSync';
import {
	getUserLeaderboardEntries,
	refreshUserLeaderboardEntries,
	subscribeUserLeaderboardEntries,
} from '@/cloud/userLeaderboardEntriesStore';
import { ALL_GAME_BOARDS, boardKey } from '@leaderboard/allBoards';
import { leaderboard } from '@leaderboard/index';
import {
	bestEntryOverall,
	globalStandingRank,
	rankOnBoard,
} from '@leaderboard/ranks';
import type { LeaderboardEntry } from '@leaderboard/types';
import { getPlayerBestOverallScore } from '@leaderboard/playerBestOverall';
import { isSelfProfileView } from '@/profile/profileViewTarget';
import { usePlayerName } from '@/player/playerName';
import type { AvatarSource } from '@/cloud/profiles';
import type {
	Difficulty,
	GameVariant,
	ProfileViewTarget,
} from '@/types/game.types';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useSyncExternalStore } from 'react';

export type { ProfileViewTarget };

export type ProfileBoardRow = {
	gameVariant: GameVariant;
	difficulty: Difficulty;
	entry: LeaderboardEntry | null;
	rank: number | null;
};

export type PlayerProfileSnapshot = {
	userId: string | null;
	displayName: string;
	avatarUrl: string | null;
	avatarSource: AvatarSource | null;
	googleAvatarUrl: string | null;
	isSelf: boolean;
	isGlobalRanks: boolean;
	loading: boolean;
	globalBest: LeaderboardEntry | null;
	globalRank: number | null;
	dailiesPlayed: number | null;
	dailiesPlayedRank: number | null;
	boardRows: ProfileBoardRow[];
	staffRole: AdminUserRole | null;
};

const EMPTY: PlayerProfileSnapshot = {
	userId: null,
	displayName: 'Player',
	avatarUrl: null,
	avatarSource: null,
	googleAvatarUrl: null,
	isSelf: false,
	isGlobalRanks: false,
	loading: false,
	globalBest: null,
	globalRank: null,
	dailiesPlayed: null,
	dailiesPlayedRank: null,
	boardRows: ALL_GAME_BOARDS.map((b) => ({ ...b, entry: null, rank: null })),
	staffRole: null,
};

function buildBoardRows(
	userEntries: LeaderboardEntry[],
	rankPool: LeaderboardEntry[],
	identity: string,
): ProfileBoardRow[] {
	const byBoard = new Map<string, LeaderboardEntry>();
	for (const entry of userEntries) {
		byBoard.set(boardKey(entry.gameVariant, entry.difficulty), entry);
	}
	return ALL_GAME_BOARDS.map(({ gameVariant, difficulty }) => {
		const entry = byBoard.get(boardKey(gameVariant, difficulty)) ?? null;
		const rank =
			entry !== null
				? rankOnBoard(rankPool, gameVariant, difficulty, identity)
				: null;
		return { gameVariant, difficulty, entry, rank };
	});
}

export function usePlayerProfile(
	opened: boolean,
	target: ProfileViewTarget | null,
	refreshKey = 0,
): PlayerProfileSnapshot {
	const { user } = useAuth();
	const { profile } = useAccountProfile();
	const localName = usePlayerName();

	const isSelf =
		target !== null && isSelfProfileView(target, user?.id);
	const cloudUserId =
		target === null
			? null
			: target.kind === 'user'
				? target.userId
				: (user?.id ?? null);

	const cachedEntries = useSyncExternalStore(
		subscribeUserLeaderboardEntries,
		() =>
			cloudUserId !== null
				? getUserLeaderboardEntries(cloudUserId)
				: null,
		() => null,
	);

	const [guestSnapshot, setGuestSnapshot] =
		useState<PlayerProfileSnapshot | null>(null);
	const [rankPool, setRankPool] = useState<LeaderboardEntry[]>([]);
	const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(
		null,
	);
	const [loadingCloud, setLoadingCloud] = useState(false);
	const [dailiesPlayedRank, setDailiesPlayedRank] = useState<number | null>(
		null,
	);
	const [staffRole, setStaffRole] = useState<AdminUserRole | null>(null);

	useLayoutEffect(() => {
		setPublicProfile(null);
		setDailiesPlayedRank(null);
		setStaffRole(null);
	}, [cloudUserId]);

	useEffect(() => {
		if (!opened || target === null) return;

		if (isSelf && !user) {
			const name = localName ?? 'Guest';
			const identity = `name:${name}`;
			const userEntries =
				localName !== null
					? leaderboard.list().filter((e) => e.playerName === localName)
					: [];
			const pool = leaderboard.list();
			const globalBest =
				localName !== null ? getPlayerBestOverallScore(localName) : null;
			setGuestSnapshot({
				userId: null,
				displayName: name,
				avatarUrl: null,
				avatarSource: null,
				googleAvatarUrl: null,
				isSelf: true,
				isGlobalRanks: false,
				loading: false,
				globalBest,
				globalRank:
					globalBest !== null ? globalStandingRank(pool, identity) : null,
				dailiesPlayed: null,
				dailiesPlayedRank: null,
				boardRows: buildBoardRows(userEntries, pool, identity),
				staffRole: null,
			});
			return;
		}

		setGuestSnapshot(null);
		if (!cloudUserId) return;

		let cancelled = false;
		setLoadingCloud(true);

		void (async () => {
			try {
				let pool = cloudSync.getCachedGlobalLeaderboard();
				if (user && pool.length === 0) {
					pool = await cloudSync.refreshGlobalLeaderboard();
				}
				if (cancelled) return;
				setRankPool(pool);

				const [otherProfile, serverStaffRole] = await Promise.all([
					isSelf ? Promise.resolve(null) : fetchPublicProfile(cloudUserId),
					fetchProfileStaffRole(cloudUserId),
				]);
				if (cancelled) return;
				setPublicProfile(otherProfile);
				setStaffRole(
					resolveProfileStaffRole(
						serverStaffRole,
						isSelf ? user?.email : null,
					),
				);

				await refreshUserLeaderboardEntries(cloudUserId, {
					force: refreshKey > 0,
				});
			} finally {
				if (!cancelled) setLoadingCloud(false);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [opened, target, isSelf, user?.id, cloudUserId, localName, refreshKey]);

	useEffect(() => {
		if (!opened || cloudUserId === null) {
			setDailiesPlayedRank(null);
			return;
		}

		const dailiesPlayed = isSelf
			? profile?.dailies_played
			: publicProfile?.dailies_played;
		const lastCountedDailyAt = isSelf
			? profile?.last_counted_daily_at
			: publicProfile?.last_counted_daily_at;

		if (
			typeof dailiesPlayed !== 'number' ||
			dailiesPlayed <= 0 ||
			!lastCountedDailyAt
		) {
			setDailiesPlayedRank(null);
			return;
		}

		let cancelled = false;
		void (async () => {
			const rank = await fetchDailiesPlayedStandingRank(
				dailiesPlayed,
				lastCountedDailyAt,
			);
			if (!cancelled) setDailiesPlayedRank(rank);
		})();

		return () => {
			cancelled = true;
		};
	}, [
		opened,
		cloudUserId,
		isSelf,
		profile?.dailies_played,
		profile?.last_counted_daily_at,
		publicProfile?.dailies_played,
		publicProfile?.last_counted_daily_at,
		refreshKey,
	]);

	const cloudSnapshot = useMemo((): PlayerProfileSnapshot | null => {
		if (cloudUserId === null) return null;
		const userEntries = cachedEntries ?? [];
		const displayName = isSelf
			? profile?.username_chosen
				? profile.display_name
				: (user?.email?.split('@')[0] ?? 'Player')
			: (publicProfile?.display_name ?? 'Player');

		const identity = cloudUserId;
		const globalBest = bestEntryOverall(userEntries);
		const boardRows = buildBoardRows(userEntries, rankPool, identity);

		let avatarUrl: string | null = null;
		if (isSelf && user && profile) {
			avatarUrl = resolveProfileAvatarUrl({ user, profile });
		} else if (publicProfile) {
			avatarUrl = resolvePublicProfileAvatarUrl(publicProfile);
		}

		return {
			userId: cloudUserId,
			displayName,
			avatarUrl,
			avatarSource: isSelf
				? (profile?.avatar_source ?? null)
				: (publicProfile?.avatar_source ?? null),
			googleAvatarUrl: isSelf
				? (profile?.google_avatar_url ?? null)
				: (publicProfile?.google_avatar_url ?? null),
			isSelf,
			isGlobalRanks: user !== null && rankPool.length > 0,
			loading: loadingCloud && cachedEntries === null,
			globalBest,
			globalRank:
				globalBest !== null ? globalStandingRank(rankPool, identity) : null,
			dailiesPlayed: isSelf
				? (profile?.dailies_played ?? null)
				: (publicProfile?.dailies_played ?? null),
			dailiesPlayedRank,
			boardRows,
			staffRole,
		};
	}, [
		cloudUserId,
		cachedEntries,
		isSelf,
		profile,
		user,
		publicProfile,
		rankPool,
		loadingCloud,
		dailiesPlayedRank,
		staffRole,
	]);

	if (!opened || target === null) return EMPTY;
	if (isSelf && !user && guestSnapshot) return guestSnapshot;
	if (cloudSnapshot) return cloudSnapshot;
	return { ...EMPTY, loading: loadingCloud };
}