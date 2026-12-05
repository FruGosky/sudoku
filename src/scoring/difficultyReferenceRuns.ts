import type { Difficulty, GameVariant } from '@/types/game.types';

export type ReferencePace = 'common' | 'fast';

/** Typical solve shapes for ordering tests (mid clue counts). */
export type ReferenceRun = { solvedCount: number; elapsedMs: number };

export const CLASSIC_DIFFICULTY_REFERENCE_RUNS: Record<
	Difficulty,
	Record<ReferencePace, ReferenceRun>
> = {
	easy: {
		common: { solvedCount: 38, elapsedMs: 4 * 60_000 },
		fast: { solvedCount: 41, elapsedMs: 110_000 },
	},
	medium: {
		common: { solvedCount: 45, elapsedMs: 8 * 60_000 },
		fast: { solvedCount: 47, elapsedMs: 5.5 * 60_000 },
	},
	hard: {
		common: { solvedCount: 53, elapsedMs: 13 * 60_000 },
		fast: { solvedCount: 55, elapsedMs: 8 * 60_000 },
	},
	extreme: {
		common: { solvedCount: 61, elapsedMs: 18 * 60_000 },
		fast: { solvedCount: 64, elapsedMs: 10 * 60_000 },
	},
};

/** Killer reference paces — extreme elite ~21 min for the >100k band. */
export const KILLER_DIFFICULTY_REFERENCE_RUNS: Record<
	Difficulty,
	Record<ReferencePace, ReferenceRun>
> = {
	easy: {
		common: { solvedCount: 53, elapsedMs: 15 * 60_000 },
		fast: { solvedCount: 55, elapsedMs: 10 * 60_000 },
	},
	medium: {
		common: { solvedCount: 61, elapsedMs: 20 * 60_000 },
		fast: { solvedCount: 63, elapsedMs: 11 * 60_000 },
	},
	hard: {
		common: { solvedCount: 68, elapsedMs: 19 * 60_000 },
		fast: { solvedCount: 70, elapsedMs: 756_000 },
	},
	extreme: {
		common: { solvedCount: 81, elapsedMs: 32 * 60_000 },
		fast: { solvedCount: 81, elapsedMs: 21 * 60_000 },
	},
};

export function referenceRunsFor(
	variant: GameVariant,
): Record<Difficulty, Record<ReferencePace, ReferenceRun>> {
	return variant === 'killer'
		? KILLER_DIFFICULTY_REFERENCE_RUNS
		: CLASSIC_DIFFICULTY_REFERENCE_RUNS;
}

const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'extreme'];

export function nextDifficulty(d: Difficulty): Difficulty | null {
	const i = DIFFICULTY_ORDER.indexOf(d);
	return i < 0 || i >= DIFFICULTY_ORDER.length - 1
		? null
		: DIFFICULTY_ORDER[i + 1]!;
}