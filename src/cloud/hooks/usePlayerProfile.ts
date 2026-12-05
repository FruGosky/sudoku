import {
	resolveProfileAvatarUrl,
	resolvePublicProfileAvatarUrl,
} from '@/cloud/avatar/resolveAvatarUrl';
import { useAuth } from '@/cloud/auth/useAuth';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import {
	fetchUserLeaderboardEntries,
} from '@/cloud/leaderboardRemote';
import { fetchPublicProfile } from '@/cloud/profiles';
import { cloudSync } from '@/cloud/sync/cloudSync';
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
import { useEffect, useState } from 'react';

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
	boardRows: ProfileBoardRow[];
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
	boardRows: ALL_GAME_BOARDS.map((b) => ({ ...b, entry: null, rank: null })),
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
	const [snapshot, setSnapshot] = useState<PlayerProfileSnapshot>(EMPTY);

	useEffect(() => {
		if (!opened || target === null) return;
		const viewTarget = target;

		let cancelled = false;
		const isSelf = isSelfProfileView(viewTarget, user?.id);

		async function load(): Promise<void> {
			setSnapshot((prev) => ({ ...prev, loading: true }));

			if (isSelf && !user) {
				const name = localName ?? 'Guest';
				const identity = `name:${name}`;
				const userEntries =
					localName !== null
						? leaderboard
								.list()
								.filter((e) => e.playerName === localName)
						: [];
				const rankPool = leaderboard.list();
				const globalBest =
					localName !== null ? getPlayerBestOverallScore(localName) : null;
				const boardRows = buildBoardRows(userEntries, rankPool, identity);
				if (cancelled) return;
				setSnapshot({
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
						globalBest !== null
							? globalStandingRank(rankPool, identity)
							: null,
					boardRows,
				});
				return;
			}

			if (!user && isSelf) return;
			const userId =
				viewTarget.kind === 'user' ? viewTarget.userId : user?.id ?? '';
			if (!userId) return;
			const cachedRanks = cloudSync.getCachedGlobalLeaderboard();
			let rankPool = cachedRanks;
			if (user && rankPool.length === 0) {
				rankPool = await cloudSync.refreshGlobalLeaderboard();
			}
			if (cancelled) return;

			const [publicProfile, userEntries] = await Promise.all([
				isSelf ? Promise.resolve(null) : fetchPublicProfile(userId),
				fetchUserLeaderboardEntries(userId),
			]);
			if (cancelled) return;

			const displayName = isSelf
				? profile?.username_chosen
					? profile.display_name
					: (user?.email?.split('@')[0] ?? 'Player')
				: (publicProfile?.display_name ?? 'Player');

			const identity = userId;
			const globalBest = bestEntryOverall(userEntries);
			const boardRows = buildBoardRows(userEntries, rankPool, identity);
			let avatarUrl: string | null = null;
			if (isSelf && user && profile) {
				avatarUrl = resolveProfileAvatarUrl({ user, profile });
			} else if (publicProfile) {
				avatarUrl = resolvePublicProfileAvatarUrl(publicProfile);
			}

			const avatarSource = isSelf
				? (profile?.avatar_source ?? null)
				: (publicProfile?.avatar_source ?? null);
			const googleAvatarUrl = isSelf
				? (profile?.google_avatar_url ?? null)
				: (publicProfile?.google_avatar_url ?? null);

			setSnapshot({
				userId,
				displayName,
				avatarUrl,
				avatarSource,
				googleAvatarUrl,
				isSelf,
				isGlobalRanks: user !== null && rankPool.length > 0,
				loading: false,
				globalBest,
				globalRank:
					globalBest !== null ? globalStandingRank(rankPool, identity) : null,
				boardRows,
			});
		}

		void load();
		return () => {
			cancelled = true;
		};
	}, [
		opened,
		target,
		user,
		user?.id,
		profile?.display_name,
		profile?.username_chosen,
		profile?.avatar_source,
		profile?.google_avatar_url,
		localName,
		refreshKey,
	]);

	return snapshot;
}