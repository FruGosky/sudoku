import { normalizePlayerName } from '@/player/playerName';
import type { Difficulty, GameVariant } from '@/types/game.types';

export function leaderboardSlotKey(
	playerName: string,
	gameVariant: GameVariant,
	difficulty: Difficulty,
): string | null {
	const normalized = normalizePlayerName(playerName);
	if (!normalized) return null;
	return `${normalized}|${gameVariant}|${difficulty}`;
}

export function isScoreBetter(
	candidate: { finalScore: number; elapsedMs: number },
	existing: { finalScore: number; elapsedMs: number },
): boolean {
	if (candidate.finalScore !== existing.finalScore) {
		return candidate.finalScore > existing.finalScore;
	}
	return candidate.elapsedMs < existing.elapsedMs;
}