import { useSudokuStore } from '@stores/useSudokuStore';
import type { Difficulty } from '@/types/game.types';
import { Text } from '@mantine/core';

const LABELS: Record<Difficulty, string> = {
	easy: 'Easy',
	medium: 'Medium',
	hard: 'Hard',
};

export function DifficultySelector() {
	const difficulty = useSudokuStore((s) => s.difficulty);

	return (
		<Text size="sm" fw={500}>
			Difficulty:{' '}
			<Text span fw={700}>
				{LABELS[difficulty]}
			</Text>
		</Text>
	);
}