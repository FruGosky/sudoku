import { useAuth } from '@/cloud/auth/useAuth';
import { cloudSync } from '@/cloud/sync/cloudSync';
import {
	getUserLeaderboardEntries,
	refreshUserLeaderboardEntries,
	subscribeUserLeaderboardEntries,
} from '@/cloud/userLeaderboardEntriesStore';
import {
	formatLeaderboardFilterScope,
	resolveLeaderboardFilterStanding,
	type LeaderboardFilterStanding,
} from '@leaderboard/filterStanding';
import { leaderboard } from '@leaderboard/index';
import { mergeGlobalWithDeviceEntries } from '@leaderboard/mergeDeviceEntries';
import type { LeaderboardEntry, LeaderboardFilter } from '@leaderboard/types';
import { usePlayerName } from '@/player/playerName';
import { useEffect, useMemo, useState } from 'react';
import { useSyncExternalStore } from 'react';

export type LeaderboardFilterStandingView =
	| { kind: 'loading' }
	| { kind: 'no-identity' }
	| { kind: 'no-score'; scopeLabel: string }
	| {
			kind: 'standing';
			scopeLabel: string;
			standing: LeaderboardFilterStanding;
	  };

export function useLeaderboardFilterStanding(
	active: boolean,
	filter: LeaderboardFilter,
	isGlobal: boolean,
): LeaderboardFilterStandingView {
	const { user } = useAuth();
	const playerName = usePlayerName();
	const userId = user?.id ?? null;

	const cachedUserEntries = useSyncExternalStore(
		subscribeUserLeaderboardEntries,
		() => (userId ? getUserLeaderboardEntries(userId) : null),
		() => null,
	);

	const [rankPool, setRankPool] = useState<LeaderboardEntry[]>([]);
	const [poolReady, setPoolReady] = useState(false);

	useEffect(() => {
		if (!active) {
			setPoolReady(false);
			setRankPool([]);
			return;
		}

		if (!isGlobal) {
			setRankPool(leaderboard.list());
			setPoolReady(true);
			return;
		}

		let cancelled = false;
		setPoolReady(false);

		void (async () => {
			let global = cloudSync.getCachedGlobalLeaderboard();
			if (global.length === 0) {
				global = await cloudSync.refreshGlobalLeaderboard();
			}
			if (cancelled) return;

			const localAll = leaderboard.list();
			const merged = userId
				? global
				: mergeGlobalWithDeviceEntries(global, localAll);
			setRankPool(merged);
			setPoolReady(true);
		})();

		if (userId) {
			void refreshUserLeaderboardEntries(userId);
		}

		return () => {
			cancelled = true;
		};
	}, [active, isGlobal, userId]);

	const scopeLabel = useMemo(
		() => formatLeaderboardFilterScope(filter),
		[filter.gameVariant, filter.difficulty],
	);

	return useMemo((): LeaderboardFilterStandingView => {
		if (!active || !poolReady) return { kind: 'loading' };

		let userEntries: LeaderboardEntry[];
		if (userId) {
			if (cachedUserEntries === null) return { kind: 'loading' };
			userEntries = cachedUserEntries;
		} else if (playerName !== null) {
			userEntries = leaderboard
				.list()
				.filter((e) => e.playerName === playerName);
		} else {
			return { kind: 'no-identity' };
		}

		const standing = resolveLeaderboardFilterStanding(
			userEntries,
			rankPool,
			filter,
		);
		if (!standing) {
			return { kind: 'no-score', scopeLabel };
		}
		return { kind: 'standing', scopeLabel, standing };
	}, [
		active,
		poolReady,
		userId,
		cachedUserEntries,
		playerName,
		rankPool,
		filter,
		scopeLabel,
	]);
}