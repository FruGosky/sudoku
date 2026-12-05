import { getAuthSnapshot } from '@/cloud/auth/session';
import { getSupabase } from '@/cloud/supabaseClient';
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
};

function rowToEntry(row: MatchHistoryRow): MatchHistoryEntry {
	return {
		id: row.client_id ?? row.id,
		playerName: row.player_name,
		gameVariant: row.game_variant,
		difficulty: row.difficulty,
		outcome: row.outcome,
		elapsedMs: Number(row.elapsed_ms),
		solvedCount: row.solved_count,
		score: row.score,
		finishedAt: row.finished_at,
	};
}

const MATCH_HISTORY_PUBLIC_LIMIT = 200;

export async function fetchUserMatchHistory(
	userId: string,
): Promise<MatchHistoryEntry[]> {
	const supabase = getSupabase();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from('match_history')
		.select(
			'id, client_id, player_name, game_variant, difficulty, outcome, elapsed_ms, solved_count, score, finished_at',
		)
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
): Promise<boolean> {
	const supabase = getSupabase();
	if (!supabase) return false;
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return false;

	const { error } = await supabase.from('match_history').insert({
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
	});

	if (error?.code === '23505') return true;
	return !error;
}