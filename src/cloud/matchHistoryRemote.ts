import { getAuthSnapshot } from '@/cloud/auth/session';
import { getSupabase } from '@/cloud/supabaseClient';
import { isPuzzleSnapshot } from '@matchHistory/puzzleSnapshot';
import type {
	AppendMatchInput,
	MatchHistoryEntry,
} from '@matchHistory/types';
import type { MatchScoreSnapshot } from '@scoring/matchScoreSnapshot';

type MatchHistoryRow = {
	id: string;
	client_id: string | null;
	player_name: string | null;
	game_variant: MatchHistoryEntry['gameVariant'];
	difficulty: MatchHistoryEntry['difficulty'];
	outcome: MatchHistoryEntry['outcome'];
	elapsed_ms: number;
	solved_count: number;
	score: MatchScoreSnapshot | null;
	finished_at: string;
	puzzle_snapshot: unknown;
};

function rowToEntry(row: MatchHistoryRow): MatchHistoryEntry {
	const snapshot = isPuzzleSnapshot(row.puzzle_snapshot)
		? row.puzzle_snapshot
		: null;
	return {
		id: row.client_id ?? row.id,
		serverId: row.id,
		playerName: row.player_name,
		gameVariant: row.game_variant,
		difficulty: row.difficulty,
		outcome: row.outcome,
		elapsedMs: Number(row.elapsed_ms),
		solvedCount: row.solved_count,
		score: row.score,
		finishedAt: row.finished_at,
		puzzleSnapshot: snapshot,
	};
}

const MATCH_REPLAY_COLUMNS =
	'id, client_id, player_name, game_variant, difficulty, outcome, elapsed_ms, solved_count, score, finished_at, puzzle_snapshot';

export async function fetchMatchReplayById(
	matchId: string,
): Promise<MatchHistoryEntry | null> {
	const supabase = getSupabase();
	if (!supabase) return null;

	const { data, error } = await supabase
		.from('match_history')
		.select(MATCH_REPLAY_COLUMNS)
		.eq('id', matchId)
		.maybeSingle();

	if (error || !data) return null;
	return rowToEntry(data as MatchHistoryRow);
}

const MATCH_HISTORY_PUBLIC_LIMIT = 200;

export async function fetchUserMatchHistory(
	userId: string,
): Promise<MatchHistoryEntry[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from('match_history')
		.select(MATCH_REPLAY_COLUMNS)
		.eq('user_id', userId)
		.order('finished_at', { ascending: false })
		.limit(MATCH_HISTORY_PUBLIC_LIMIT);

	if (error || !data) return [];
	return (data as MatchHistoryRow[]).map(rowToEntry);
}

export async function fetchRemoteMatchHistory(): Promise<MatchHistoryEntry[]> {
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return [];
	return fetchUserMatchHistory(userId);
}

export async function insertRemoteMatch(
	input: AppendMatchInput,
	clientId: string,
): Promise<string | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return null;

	const payload: Record<string, unknown> = {
		user_id: userId,
		client_id: clientId,
		player_name: input.playerName,
		game_variant: input.gameVariant,
		difficulty: input.difficulty,
		outcome: input.outcome,
		elapsed_ms: input.elapsedMs,
		solved_count: input.solvedCount,
		score: input.score,
		finished_at: input.finishedAt ?? new Date().toISOString(),
	};
	if (input.puzzleSnapshot) {
		payload.puzzle_snapshot = input.puzzleSnapshot;
	}

	const { data, error } = await supabase
		.from('match_history')
		.insert(payload)
		.select('id')
		.maybeSingle();

	if (error?.code === '23505') {
		const { data: existing } = await supabase
			.from('match_history')
			.select('id')
			.eq('user_id', userId)
			.eq('client_id', clientId)
			.maybeSingle();
		return existing?.id ?? null;
	}
	if (error || !data?.id) return null;
	return String(data.id);
}