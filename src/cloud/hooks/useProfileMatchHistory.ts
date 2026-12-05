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
	allowDeviceLocalHistory: boolean;
	refreshKey: number;
}): Result {
	const { profileUserId, allowDeviceLocalHistory, refreshKey } = params;
	const cloudAvailable = isSupabaseConfigured();

	const remoteEntries = useSyncExternalStore(
		subscribeUserMatchHistory,
		() => {
			if (profileUserId === null || allowDeviceLocalHistory) return null;
			return getUserMatchHistory(profileUserId);
		},
		() => null,
	);

	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (allowDeviceLocalHistory || profileUserId === null || !cloudAvailable) {
			setLoading(false);
			return;
		}

		let cancelled = false;
		setLoading(true);
		void refreshUserMatchHistory(profileUserId, {
			force: refreshKey > 0,
		})
			.catch(() => undefined)
			.finally(() => {
				if (!cancelled) setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, [allowDeviceLocalHistory, profileUserId, cloudAvailable, refreshKey]);

	const entries: MatchHistoryEntry[] = allowDeviceLocalHistory
		? matchHistory.list()
		: !cloudAvailable || profileUserId === null
			? []
			: (remoteEntries ?? []);

	if (allowDeviceLocalHistory) {
		return {
			entries,
			loading: false,
			showSyncedNote: false,
		};
	}

	if (!cloudAvailable || profileUserId === null) {
		return { entries: [], loading: false, showSyncedNote: false };
	}

	return {
		entries,
		loading: loading && remoteEntries === null,
		showSyncedNote: true,
	};
}