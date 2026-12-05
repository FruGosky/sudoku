import {
	getAccountBestScore,
	refreshAccountBestScore,
	subscribeAccountBestScore,
} from '@/cloud/accountBestScore';
import { useAuth } from '@/cloud/auth/useAuth';
import { getPlayerBestOverallScore } from '@leaderboard/playerBestOverall';
import { usePlayerName } from '@/player/playerName';
import { useEffect, useState } from 'react';
import { useSyncExternalStore } from 'react';

export function useHomeBestScore(): {
	bestScore: number | null;
	loading: boolean;
	source: 'local' | 'cloud';
} {
	const { user, configured } = useAuth();
	const playerName = usePlayerName();
	const cloudBest = useSyncExternalStore(
		subscribeAccountBestScore,
		getAccountBestScore,
		() => null,
	);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!configured || !user) return;
		setLoading(true);
		void refreshAccountBestScore().finally(() => setLoading(false));
	}, [configured, user?.id]);

	if (user) {
		return {
			bestScore: cloudBest,
			loading,
			source: 'cloud',
		};
	}

	const local =
		playerName !== null ? getPlayerBestOverallScore(playerName) : null;
	return {
		bestScore: local?.finalScore ?? null,
		loading: false,
		source: 'local',
	};
}