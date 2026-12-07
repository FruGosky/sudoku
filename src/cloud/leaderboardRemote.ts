import { resolvePublicProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import { getAuthSnapshot } from '@/cloud/auth/session';
import { getAccountProfile } from '@/cloud/profileStore';
import { mapPublicProfile, type PublicProfile } from '@/cloud/profiles';
import { getSupabase } from '@/cloud/supabaseClient';
import type {
	LeaderboardEntry,
	LeaderboardFilter,
	UpsertPersonalBestInput,
} from '@leaderboard/types';
import type { Difficulty, GameVariant } from '@/types/game.types';

const LEADERBOARD_GLOBAL_SELECT = `
	user_id,
	game_variant,
	difficulty,
	final_score,
	base_score,
	time_mult,
	time_fine_bonus,
	solved_count,
	elapsed_ms,
	achieved_at,
	profiles ( display_name, updated_at, avatar_path, avatar_source, google_avatar_url )
`;

type LeaderboardRow = {
	user_id: string;
	game_variant: GameVariant;
	difficulty: Difficulty;
	final_score: number;
	base_score: number;
	time_mult: number;
	time_fine_bonus: number;
	solved_count: number;
	elapsed_ms: number;
	achieved_at: string;
	profiles: Record<string, unknown> | Record<string, unknown>[] | null;
};

function joinedPublicProfile(
	profiles: LeaderboardRow['profiles'],
): PublicProfile | null {
	const raw = Array.isArray(profiles) ? profiles[0] : profiles;
	if (!raw || typeof raw !== 'object') return null;
	return mapPublicProfile(raw);
}

function rowToEntry(row: LeaderboardRow): LeaderboardEntry | null {
	const publicProfile = joinedPublicProfile(row.profiles);
	const playerName = publicProfile?.display_name;
	if (!playerName) return null;
	const id = `${row.user_id}|${row.game_variant}|${row.difficulty}`;
	return {
		id,
		userId: row.user_id,
		playerName,
		avatarUrl: publicProfile
			? resolvePublicProfileAvatarUrl(publicProfile)
			: null,
		gameVariant: row.game_variant,
		difficulty: row.difficulty,
		finalScore: row.final_score,
		baseScore: row.base_score,
		timeMult: row.time_mult,
		timeFineBonus: row.time_fine_bonus,
		solvedCount: row.solved_count,
		elapsedMs: Number(row.elapsed_ms),
		achievedAt: row.achieved_at,
	};
}

function mapMyRow(
	row: Omit<LeaderboardRow, 'profiles'>,
	playerName: string,
): LeaderboardEntry {
	return {
		id: `${row.user_id}|${row.game_variant}|${row.difficulty}`,
		userId: row.user_id,
		playerName,
		gameVariant: row.game_variant,
		difficulty: row.difficulty,
		finalScore: row.final_score,
		baseScore: row.base_score,
		timeMult: row.time_mult,
		timeFineBonus: row.time_fine_bonus,
		solvedCount: row.solved_count,
		elapsedMs: Number(row.elapsed_ms),
		achievedAt: row.achieved_at,
	};
}

type MyLeaderboardRow = Omit<LeaderboardRow, 'profiles'>;

export async function fetchUserLeaderboardEntries(
	userId: string,
): Promise<LeaderboardEntry[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const selfId = getAuthSnapshot().user?.id;
	let playerName: string | null =
		selfId === userId ? (getAccountProfile()?.display_name ?? null) : null;

	if (!playerName) {
		const { data: profile } = await supabase
			.from('profiles')
			.select('display_name')
			.eq('id', userId)
			.maybeSingle();
		playerName =
			profile && typeof profile.display_name === 'string'
				? profile.display_name
				: 'Player';
	}

	const { data, error } = await supabase
		.from('leaderboard_entries')
		.select(
			'user_id, game_variant, difficulty, final_score, base_score, time_mult, time_fine_bonus, solved_count, elapsed_ms, achieved_at',
		)
		.eq('user_id', userId);

	if (error || !data) return [];
	return (data as MyLeaderboardRow[]).map((row) =>
		mapMyRow(row, playerName),
	);
}

export async function fetchMyLeaderboardEntries(): Promise<LeaderboardEntry[]> {
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return [];
	return fetchUserLeaderboardEntries(userId);
}

function applyGlobalLeaderboardOrdering<
	T extends {
		order: (
			column: string,
			options: { ascending: boolean },
		) => T;
	},
>(query: T): T {
	return query
		.order('final_score', { ascending: false })
		.order('elapsed_ms', { ascending: true })
		.order('achieved_at', { ascending: false });
}

export type GlobalLeaderboardPageResult = {
	entries: LeaderboardEntry[];
	hasMore: boolean;
};

export async function fetchGlobalLeaderboardPage(
	filter: LeaderboardFilter,
	offset: number,
	limit: number,
): Promise<GlobalLeaderboardPageResult> {
	const supabase = getSupabase();
	if (!supabase) return { entries: [], hasMore: false };

	let query = supabase
		.from('leaderboard_entries')
		.select(LEADERBOARD_GLOBAL_SELECT);

	if (filter.gameVariant !== 'all') {
		query = query.eq('game_variant', filter.gameVariant);
	}
	if (filter.difficulty !== 'all') {
		query = query.eq('difficulty', filter.difficulty);
	}

	query = applyGlobalLeaderboardOrdering(query).range(
		offset,
		offset + limit - 1,
	);

	const { data, error } = await query;
	if (error || !data) return { entries: [], hasMore: false };

	const entries = (data as LeaderboardRow[])
		.map(rowToEntry)
		.filter((e): e is LeaderboardEntry => e !== null);

	return {
		entries,
		hasMore: entries.length === limit,
	};
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const all: LeaderboardEntry[] = [];
	const pageSize = 200;
	let offset = 0;
	for (;;) {
		const { entries, hasMore } = await fetchGlobalLeaderboardPage(
			{ gameVariant: 'all', difficulty: 'all' },
			offset,
			pageSize,
		);
		all.push(...entries);
		if (!hasMore) break;
		offset += pageSize;
	}
	return all;
}

export type RemoteUpsertResult = {
	improved: boolean;
	previousBestFinalScore: number | null;
};

export async function deleteRemoteLeaderboardEntry(entry: {
	userId: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
}): Promise<boolean> {
	const supabase = getSupabase();
	if (!supabase) return false;
	if (!getAuthSnapshot().user) return false;

	const { error } = await supabase
		.from('leaderboard_entries')
		.delete()
		.eq('user_id', entry.userId)
		.eq('game_variant', entry.gameVariant)
		.eq('difficulty', entry.difficulty);

	return !error;
}

export async function upsertRemotePersonalBest(
	input: UpsertPersonalBestInput,
): Promise<RemoteUpsertResult | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	if (!getAuthSnapshot().user) return null;

	const achievedAt = input.achievedAt ?? new Date().toISOString();
	const { data, error } = await supabase.rpc('upsert_leaderboard_entry', {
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
		previous_best?: { final_score: number } | null;
	};
	return {
		improved: Boolean(payload.improved),
		previousBestFinalScore:
			payload.previous_best && typeof payload.previous_best.final_score === 'number'
				? payload.previous_best.final_score
				: null,
	};
}