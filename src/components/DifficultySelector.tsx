import { useSudokuStore } from '@stores/useSudokuStore';
import type { Difficulty, GameVariant } from '@/types/game.types';
import { Text } from '@mantine/core';

const DIFF_LABELS: Record<Difficulty, string> = {
	easy: 'Easy',
	medium: 'Medium',
	hard: 'Hard',
};

const VARIANT_LABELS: Record<GameVariant, string> = {
	classic: 'Classic',
	killer: 'Killer',
};

export function DifficultySelector() {
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);

	return (
		<Text size="sm" fw={500} className="difficulty-label">
			<Text span fw={700}>
				{VARIANT_LABELS[gameVariant]}
			</Text>
			<Text span inherit c="dimmed">
				{' · '}
			</Text>
			<Text span fw={700}>
				{DIFF_LABELS[difficulty]}
			</Text>
		</Text>
	);
}