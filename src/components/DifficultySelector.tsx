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
	const playMode = useSudokuStore((s) => s.playMode);
	const activeDailyId = useSudokuStore((s) => s.activeDailyId);
	const dailyScoreEligible = useSudokuStore((s) => s.dailyScoreEligible);

	return (
		<Stack gap={2} className="game-mode-block">
			<Text size="sm" fw={500} className="difficulty-label">
				{playMode === 'replay' ? (
					<>
						<Text span fw={700}>
							Replay
						</Text>
						<Text span inherit c="dimmed">
							{' · '}
						</Text>
					</>
				) : null}
				{playMode === 'daily' && activeDailyId ? (
					<>
						<Text span fw={700}>
							Daily{dailyScoreEligible ? '' : ' · for fun'}
						</Text>
						<Text span inherit c="dimmed">
							{' · '}
						</Text>
					</>
				) : null}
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