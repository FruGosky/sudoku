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

export const GAME_VARIANT_OPTIONS: { value: GameVariant; label: string }[] = [
	{ value: 'classic', label: 'Classic' },
	{ value: 'killer', label: 'Killer' },
];

export const DIFFICULTY_OPTIONS: { value: Difficulty; label: string }[] = [
	{ value: 'easy', label: 'Easy' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'hard', label: 'Hard' },
	{ value: 'extreme', label: 'Extreme' },
];

export function formatGameModeLine(
	variant: GameVariant,
	difficulty: Difficulty,
): string {
	return `${VARIANT_LABELS[variant]} · ${DIFFICULTY_LABELS[difficulty]}`;
}