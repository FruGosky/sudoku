import type { Difficulty, GameVariant } from '@/types/game.types';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
	easy: 'Easy',
	medium: 'Medium',
	hard: 'Hard',
	extreme: 'Extreme',
};

export const VARIANT_LABELS: Record<GameVariant, string> = {
	classic: 'Classic',
	killer: 'Killer',
};

export function formatGameModeLine(
	variant: GameVariant,
	difficulty: Difficulty,
): string {
	return `${VARIANT_LABELS[variant]} · ${DIFFICULTY_LABELS[difficulty]}`;
}