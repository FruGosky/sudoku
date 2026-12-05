import { useAuth } from '@/cloud/auth/useAuth';
import { cloudSync } from '@/cloud/sync/cloudSync';
import { leaderboard, type LeaderboardEntry } from '@leaderboard/index';
import { useEffect, useState } from 'react';

export function useGlobalLeaderboard(opened: boolean): {
	entries: LeaderboardEntry[];
	loading: boolean;
	isGlobal: boolean;
} {
	const { user } = useAuth();
	const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
	const [loading, setLoading] = useState(false);
	const isGlobal = user !== null;

	useEffect(() => {
		if (!opened) return;

		if (!user) {
			setEntries(leaderboard.list());
			setLoading(false);
			return;
		}

		const cached = cloudSync.getCachedGlobalLeaderboard();
		if (cached.length > 0) setEntries(cached);

		let cancelled = false;
		setLoading(true);
		void cloudSync.refreshGlobalLeaderboard().then((rows) => {
			if (cancelled) return;
			setEntries(rows);
			setLoading(false);
		});

		return () => {
			cancelled = true;
		};
	}, [opened, user?.id]);

	return { entries, loading, isGlobal };
}