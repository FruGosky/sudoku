import { useAuth } from '@/cloud/auth/useAuth';
import { isSupabaseConfigured } from '@/cloud/env';
import { cloudSync } from '@/cloud/sync/cloudSync';
import { mergeGlobalWithDeviceEntries } from '@leaderboard/mergeDeviceEntries';
import { leaderboard, type LeaderboardEntry } from '@leaderboard/index';
import { useEffect, useState } from 'react';

export function useGlobalLeaderboard(opened: boolean): {
	entries: LeaderboardEntry[];
	loading: boolean;
	/** Global scores from Supabase are included (not device-only mode). */
	isGlobal: boolean;
	isSignedIn: boolean;
} {
	const { user } = useAuth();
	const remoteLeaderboard = isSupabaseConfigured();
	const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!opened) return;

		if (!remoteLeaderboard) {
			setEntries(leaderboard.list());
			setLoading(false);
			return;
		}

		const applyMerged = (globalRows: LeaderboardEntry[]) => {
			if (user) {
				setEntries(globalRows);
				return;
			}
			setEntries(mergeGlobalWithDeviceEntries(globalRows, leaderboard.list()));
		};

		const cached = cloudSync.getCachedGlobalLeaderboard();
		if (cached.length > 0) applyMerged(cached);

		let cancelled = false;
		setLoading(true);
		void cloudSync.refreshGlobalLeaderboard().then((rows) => {
			if (cancelled) return;
			applyMerged(rows);
			setLoading(false);
		});

		return () => {
			cancelled = true;
		};
	}, [opened, remoteLeaderboard, user?.id]);

	return {
		entries,
		loading,
		isGlobal: remoteLeaderboard,
		isSignedIn: user !== null,
	};
}