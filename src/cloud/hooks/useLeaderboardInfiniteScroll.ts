import { cloudSync } from '@/cloud/sync/cloudSync';
import {
	deleteRemoteLeaderboardEntry,
	fetchGlobalLeaderboardPage,
} from '@/cloud/leaderboardRemote';
import { invalidateUserLeaderboardEntries } from '@/cloud/userLeaderboardEntriesStore';
import { isSupabaseConfigured } from '@/cloud/env';
import { useAuth } from '@/cloud/auth/useAuth';
import {
	filterLeaderboardEntries,
	leaderboard,
	sortLeaderboardEntries,
	type LeaderboardEntry,
	type LeaderboardFilter,
} from '@leaderboard/index';
import { deviceOnlyLeaderboardEntries } from '@leaderboard/mergeDeviceEntries';
import { removeLocalLeaderboardEntryById } from '@leaderboard/localStorageAdapter';
import { LEADERBOARD_FETCH_CHUNK } from '@leaderboard/paginationConstants';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

function appendUnique(
	existing: LeaderboardEntry[],
	page: LeaderboardEntry[],
): LeaderboardEntry[] {
	if (page.length === 0) return existing;
	const ids = new Set(existing.map((e) => e.id));
	const next = [...existing];
	for (const entry of page) {
		if (ids.has(entry.id)) continue;
		ids.add(entry.id);
		next.push(entry);
	}
	return next;
}

export function useLeaderboardInfiniteScroll(
	opened: boolean,
	filter: LeaderboardFilter,
): {
	entries: LeaderboardEntry[];
	loading: boolean;
	loadingMore: boolean;
	hasMore: boolean;
	loadMore: () => void;
	removeEntry: (entry: LeaderboardEntry) => Promise<boolean>;
	isGlobal: boolean;
	isSignedIn: boolean;
} {
	const remoteLeaderboard = isSupabaseConfigured();
	const { user } = useAuth();
	const [globalLoaded, setGlobalLoaded] = useState<LeaderboardEntry[]>([]);
	const [localVisibleCount, setLocalVisibleCount] = useState(
		LEADERBOARD_FETCH_CHUNK,
	);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);
	const [loadingMore, setLoadingMore] = useState(false);
	const [localListRevision, setLocalListRevision] = useState(0);
	const requestGenRef = useRef(0);

	const resetRemote = useCallback(() => {
		setGlobalLoaded([]);
		setHasMore(true);
	}, []);

	useEffect(() => {
		if (!opened) return;

		if (!remoteLeaderboard) {
			setLocalVisibleCount(LEADERBOARD_FETCH_CHUNK);
			setHasMore(true);
			setLoading(false);
			return;
		}

		const gen = ++requestGenRef.current;
		resetRemote();
		setLoading(true);

		void fetchGlobalLeaderboardPage(filter, 0, LEADERBOARD_FETCH_CHUNK)
			.then(({ entries, hasMore: more }) => {
				if (gen !== requestGenRef.current) return;
				setGlobalLoaded(entries);
				setHasMore(more);
			})
			.finally(() => {
				if (gen === requestGenRef.current) setLoading(false);
			});
	}, [
		opened,
		remoteLeaderboard,
		filter.gameVariant,
		filter.difficulty,
		resetRemote,
	]);

	const localFilteredSorted = useMemo(() => {
		if (!opened || remoteLeaderboard) return [];
		return sortLeaderboardEntries(
			filterLeaderboardEntries(leaderboard.list(), filter),
		);
	}, [opened, remoteLeaderboard, filter, localListRevision]);

	const deviceOnly = useMemo(() => {
		if (!opened || !remoteLeaderboard || user) return [];
		const local = filterLeaderboardEntries(leaderboard.list(), filter);
		return deviceOnlyLeaderboardEntries(globalLoaded, local);
	}, [
		opened,
		remoteLeaderboard,
		user,
		globalLoaded,
		filter.gameVariant,
		filter.difficulty,
	]);

	const entries = useMemo(() => {
		if (!opened) return [];
		if (!remoteLeaderboard) {
			return localFilteredSorted.slice(0, localVisibleCount);
		}
		if (user) return globalLoaded;
		return sortLeaderboardEntries([...globalLoaded, ...deviceOnly]);
	}, [
		opened,
		remoteLeaderboard,
		user,
		globalLoaded,
		deviceOnly,
		localFilteredSorted,
		localVisibleCount,
	]);

	const remoteHasMore = hasMore;
	const localHasMore =
		!remoteLeaderboard && localVisibleCount < localFilteredSorted.length;

	const loadMore = useCallback(() => {
		if (!opened || loading || loadingMore) return;

		if (!remoteLeaderboard) {
			if (!localHasMore) return;
			setLoadingMore(true);
			setLocalVisibleCount((n) =>
				Math.min(n + LEADERBOARD_FETCH_CHUNK, localFilteredSorted.length),
			);
			setLoadingMore(false);
			return;
		}

		if (!remoteHasMore) return;

		const gen = requestGenRef.current;
		const offset = globalLoaded.length;
		setLoadingMore(true);
		void fetchGlobalLeaderboardPage(filter, offset, LEADERBOARD_FETCH_CHUNK)
			.then(({ entries: page, hasMore: more }) => {
				if (gen !== requestGenRef.current) return;
				setGlobalLoaded((prev) => appendUnique(prev, page));
				setHasMore(more);
			})
			.finally(() => {
				if (gen === requestGenRef.current) setLoadingMore(false);
			});
	}, [
		opened,
		loading,
		loadingMore,
		remoteLeaderboard,
		localHasMore,
		localFilteredSorted.length,
		remoteHasMore,
		globalLoaded.length,
		filter,
	]);

	const removeEntry = useCallback(
		async (entry: LeaderboardEntry): Promise<boolean> => {
			if (entry.userId && remoteLeaderboard) {
				const ok = await deleteRemoteLeaderboardEntry({
					userId: entry.userId,
					gameVariant: entry.gameVariant,
					difficulty: entry.difficulty,
				});
				if (!ok) return false;
				setGlobalLoaded((prev) =>
					prev.filter(
						(row) =>
							!(
								row.userId === entry.userId &&
								row.gameVariant === entry.gameVariant &&
								row.difficulty === entry.difficulty
							),
					),
				);
				invalidateUserLeaderboardEntries(entry.userId);
				void cloudSync.refreshGlobalLeaderboard();
				return true;
			}

			const ok = removeLocalLeaderboardEntryById(entry.id);
			if (ok) setLocalListRevision((n) => n + 1);
			return ok;
		},
		[remoteLeaderboard],
	);

	return {
		entries,
		loading,
		loadingMore,
		hasMore: remoteLeaderboard ? remoteHasMore : localHasMore,
		loadMore,
		removeEntry,
		isGlobal: remoteLeaderboard,
		isSignedIn: user !== null,
	};
}