import { resolvePublicProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import { getAuthSnapshot } from '@/cloud/auth/session';
import { mapPublicProfile } from '@/cloud/profiles';
import { getSupabase } from '@/cloud/supabaseClient';
import type { Difficulty, GameVariant } from '@/types/game.types';

export type DailyScoreRow = {
	id: string;
	userId: string;
	playerName: string;
	avatarUrl: string | null;
	dailyId: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	finalScore: number;
	elapsedMs: number;
	achievedAt: string;
};

export type DailiesPlayedRow = {
	userId: string;
	playerName: string;
	avatarUrl: string | null;
	dailiesPlayed: number;
};

export type UpsertDailyScoreInput = {
	dailyId: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	finalScore: number;
	baseScore: number;
	timeMult: number;
	timeFineBonus: number;
	solvedCount: number;
	elapsedMs: number;
	achievedAt?: string;
};

export type UpsertDailyScoreResult = {
	improved: boolean;
	countedDaily: boolean;
	alreadyScored: boolean;
	dailiesPlayed: number;
	previousBestFinalScore: number | null;
};

function mapDailyScoreRow(
	row: Record<string, unknown>,
	profile: Record<string, unknown> | null,
): DailyScoreRow {
	const profileData = profile ? mapPublicProfile(profile) : null;
	return {
		id: String(row.id),
		userId: String(row.user_id),
		playerName: profileData?.display_name ?? 'Player',
		avatarUrl: profileData
			? resolvePublicProfileAvatarUrl(profileData)
			: null,
		dailyId: String(row.daily_id),
		gameVariant: row.game_variant as GameVariant,
		difficulty: row.difficulty as Difficulty,
		finalScore: Number(row.final_score),
		elapsedMs: Number(row.elapsed_ms),
		achievedAt: String(row.achieved_at),
	};
}

export async function fetchDailyLeaderboard(
	dailyId: string,
	limit = 50,
): Promise<DailyScoreRow[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from('daily_scores')
		.select(
			`
			id,
			user_id,
			daily_id,
			game_variant,
			difficulty,
			final_score,
			elapsed_ms,
			achieved_at,
			profiles (
				id,
				display_name,
				updated_at,
				avatar_path,
				avatar_source,
				google_avatar_url
			)
		`,
		)
		.eq('daily_id', dailyId)
		.order('final_score', { ascending: false })
		.order('elapsed_ms', { ascending: true })
		.limit(limit);

	if (error || !data) return [];

	return data.map((row) => {
		const raw = row as Record<string, unknown>;
		const profile = raw.profiles;
		const profileRecord =
			profile && typeof profile === 'object' && !Array.isArray(profile)
				? (profile as Record<string, unknown>)
				: null;
		return mapDailyScoreRow(raw, profileRecord);
	});
}

export async function fetchMyDailyScore(
	dailyId: string,
): Promise<DailyScoreRow | null> {
	const supabase = getSupabase();
	const userId = getAuthSnapshot().user?.id;
	if (!supabase || !userId) return null;

	const { data, error } = await supabase
		.from('daily_scores')
		.select(
			`
			id,
			user_id,
			daily_id,
			game_variant,
			difficulty,
			final_score,
			elapsed_ms,
			achieved_at,
			profiles (
				id,
				display_name,
				updated_at,
				avatar_path,
				avatar_source,
				google_avatar_url
			)
		`,
		)
		.eq('user_id', userId)
		.eq('daily_id', dailyId)
		.maybeSingle();

	if (error || !data) return null;

	const raw = data as Record<string, unknown>;
	const profile = raw.profiles;
	const profileRecord =
		profile && typeof profile === 'object' && !Array.isArray(profile)
			? (profile as Record<string, unknown>)
			: null;
	return mapDailyScoreRow(raw, profileRecord);
}

export async function fetchDailiesPlayedLeaderboard(
	limit = 50,
): Promise<DailiesPlayedRow[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from('profiles')
		.select(
			'id, display_name, dailies_played, avatar_path, avatar_source, google_avatar_url',
		)
		.gt('dailies_played', 0)
		.order('dailies_played', { ascending: false })
		.order('last_counted_daily_at', { ascending: true })
		.limit(limit);

	if (error || !data) return [];

	return data.map((row) => {
		const profile = mapPublicProfile(row as Record<string, unknown>);
		return {
			userId: profile.id,
			playerName: profile.display_name,
			avatarUrl: resolvePublicProfileAvatarUrl(profile),
			dailiesPlayed: Number(
				(row as Record<string, unknown>).dailies_played ?? 0,
			),
		};
	});
}

/** Standing on the lifetime dailies leaderboard (same sort as `fetchDailiesPlayedLeaderboard`). */
export async function fetchDailiesPlayedStandingRank(
	dailiesPlayed: number,
	lastCountedDailyAt: string,
): Promise<number | null> {
	if (dailiesPlayed <= 0) return null;
	const supabase = getSupabase();
	if (!supabase) return null;

	const [{ count: higher }, { count: tiedEarlier }] = await Promise.all([
		supabase
			.from('profiles')
			.select('id', { count: 'exact', head: true })
			.gt('dailies_played', dailiesPlayed),
		supabase
			.from('profiles')
			.select('id', { count: 'exact', head: true })
			.eq('dailies_played', dailiesPlayed)
			.lt('last_counted_daily_at', lastCountedDailyAt),
	]);

	if (higher === null && tiedEarlier === null) return null;
	return (higher ?? 0) + (tiedEarlier ?? 0) + 1;
}

export async function upsertRemoteDailyScore(
	input: UpsertDailyScoreInput,
): Promise<UpsertDailyScoreResult | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	if (!getAuthSnapshot().user) return null;

	const achievedAt = input.achievedAt ?? new Date().toISOString();
	const { data, error } = await supabase.rpc('upsert_daily_score', {
		p_daily_id: input.dailyId,
		p_game_variant: input.gameVariant,
		p_difficulty: input.difficulty,
		p_final_score: input.finalScore,
		p_base_score: input.baseScore,
		p_time_mult: input.timeMult,
		p_time_fine_bonus: input.timeFineBonus,
		p_solved_count: input.solvedCount,
		p_elapsed_ms: input.elapsedMs,
		p_achieved_at: achievedAt,
	});

	if (error || !data || typeof data !== 'object') return null;

	const payload = data as {
		improved?: boolean;
		counted_daily?: boolean;
		already_scored?: boolean;
		dailies_played?: number;
		previous_best?: { final_score: number } | null;
	};

	return {
		improved: Boolean(payload.improved),
		countedDaily: Boolean(payload.counted_daily),
		alreadyScored: Boolean(payload.already_scored),
		dailiesPlayed:
			typeof payload.dailies_played === 'number' ? payload.dailies_played : 0,
		previousBestFinalScore:
			payload.previous_best &&
			typeof payload.previous_best.final_score === 'number'
				? payload.previous_best.final_score
				: null,
	};
}