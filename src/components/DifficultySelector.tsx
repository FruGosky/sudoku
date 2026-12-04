import {
	DIFFICULTY_LABELS,
	VARIANT_LABELS,
} from '@/constants/gameLabels';
import { GameTimer } from '@components/GameTimer';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Stack, Text } from '@mantine/core';

export function DifficultySelector() {
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);

	return (
		<Stack gap={2} className="game-mode-block">
			<Text size="sm" fw={500} className="difficulty-label">
				<Text span fw={700}>
					{VARIANT_LABELS[gameVariant]}
				</Text>
				<Text span inherit c="dimmed">
					{' · '}
				</Text>
				<Text span fw={700}>
					{DIFFICULTY_LABELS[difficulty]}
				</Text>
			</Text>
			<GameTimer />
		</Stack>
	);
}