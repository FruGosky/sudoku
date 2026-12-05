import { isSupabaseConfigured } from '@/cloud/env';
import {
	getUserMatchHistory,
	refreshUserMatchHistory,
	subscribeUserMatchHistory,
} from '@/cloud/userMatchHistoryStore';
import { matchHistory } from '@matchHistory/index';
import type { MatchHistoryEntry } from '@matchHistory/types';
import { useEffect, useState } from 'react';
import { useSyncExternalStore } from 'react';

type Result = {
	entries: MatchHistoryEntry[];
	loading: boolean;
	showSyncedNote: boolean;
};

export function useProfileMatchHistory(params: {
	profileUserId: string | null;
	isSelf: boolean;
	refreshKey: number;
}): Result {
	const { profileUserId, isSelf, refreshKey } = params;
	const cloudAvailable = isSupabaseConfigured();

	const remoteEntries = useSyncExternalStore(
		subscribeUserMatchHistory,
		() =>
			profileUserId !== null && !isSelf
				? getUserMatchHistory(profileUserId)
				: null,
		() => null,
	);

	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (isSelf || profileUserId === null || !cloudAvailable) return;

		let cancelled = false;
		setLoading(true);
		void refreshUserMatchHistory(profileUserId, { force: refreshKey > 0 })
			.catch(() => undefined)
			.finally(() => {
				if (!cancelled) setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, [isSelf, profileUserId, cloudAvailable, refreshKey]);

	if (isSelf) {
		return {
			entries: matchHistory.list(),
			loading: false,
			showSyncedNote: false,
		};
	}

	if (!cloudAvailable || profileUserId === null) {
		return { entries: [], loading: false, showSyncedNote: false };
	}

	return {
		entries: remoteEntries ?? [],
		loading: loading && remoteEntries === null,
		showSyncedNote: true,
	};
}