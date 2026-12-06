import { useAuth } from '@/cloud/auth/useAuth';
import {
	fetchDailyLeaderboard,
	fetchDailiesPlayedLeaderboard,
	fetchMyDailyScore,
	type DailyScoreRow,
	type DailiesPlayedRow,
} from '@/cloud/dailyRemote';
import {
	isDailyScoreEligible,
	markLocalDailyScored,
} from '@/daily/dailyScoreEligibility';
import { getCurrentDailyId, msUntilDailyReset } from '@/daily/dailyPeriod';
import { dailyPuzzleSpec } from '@/daily/dailyPuzzleSpec';
import { isSupabaseConfigured } from '@/cloud/env';
import { formatGameModeLine } from '@/constants/gameLabels';
import { useEffect, useState } from 'react';

export function useDailyHubData(active: boolean) {
	const { user } = useAuth();
	const dailyId = getCurrentDailyId();
	const spec = dailyPuzzleSpec(dailyId);
	const modeLine = formatGameModeLine(spec.gameVariant, spec.difficulty);

	const [msRemaining, setMsRemaining] = useState(() => msUntilDailyReset());
	const [todayScores, setTodayScores] = useState<DailyScoreRow[]>([]);
	const [dailiesLeaders, setDailiesLeaders] = useState<DailiesPlayedRow[]>([]);
	const [loading, setLoading] = useState(false);
	const [myTodayScore, setMyTodayScore] = useState<DailyScoreRow | null>(
		null,
	);

	useEffect(() => {
		if (!active) return;
		const tick = () => setMsRemaining(msUntilDailyReset());
		tick();
		const id = window.setInterval(tick, 1000);
		return () => window.clearInterval(id);
	}, [active, dailyId]);

	useEffect(() => {
		if (!active) return;
		if (!isSupabaseConfigured()) {
			setTodayScores([]);
			setDailiesLeaders([]);
			setMyTodayScore(null);
			return;
		}

		let cancelled = false;
		setLoading(true);
		void (async () => {
			try {
				const [today, totals, mine] = await Promise.all([
					fetchDailyLeaderboard(dailyId),
					fetchDailiesPlayedLeaderboard(),
					user ? fetchMyDailyScore(dailyId) : Promise.resolve(null),
				]);
				if (cancelled) return;
				if (mine) {
					markLocalDailyScored(dailyId);
				}
				setTodayScores(today);
				setDailiesLeaders(totals);
				setMyTodayScore(mine);
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [active, dailyId, user?.id]);

	const dailyScoredToday =
		myTodayScore !== null || !isDailyScoreEligible(dailyId);

	return {
		dailyId,
		modeLine,
		msRemaining,
		todayScores,
		dailiesLeaders,
		myTodayScore,
		dailyScoredToday,
		dailyScoreEligible: !dailyScoredToday,
		loading,
		cloudConfigured: isSupabaseConfigured(),
	};
}