import { ElapsedTimeStat } from '@components/ElapsedTimeStat';
import { formatGameModeLine } from '@/constants/gameLabels';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Modal, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export function GameOverModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'gameOver');
	const playAgain = useSudokuStore((s) => s.playAgain);
	const previewLostBoard = useSudokuStore((s) => s.previewLostBoard);
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);

	useEffect(() => {
		if (!opened) return;
		document.body.classList.add('game-over-fx');
		return () => document.body.classList.remove('game-over-fx');
	}, [opened]);

	return (
		<Modal
			opened={opened}
			onClose={() => {}}
			centered
			withCloseButton={false}
			closeOnClickOutside={false}
			closeOnEscape={false}
			classNames={{ content: 'game-over-modal' }}
		>
			<Stack gap="md" align="center" className="game-over-modal__body">
				<Title order={3} className="game-over-modal__title">
					Game over
				</Title>
				<Text size="sm" fw={600}>
					{formatGameModeLine(gameVariant, difficulty)}
				</Text>
				<Text size="sm" c="dimmed">
					Three mistakes — try another puzzle.
				</Text>
				<ElapsedTimeStat />
				<Button variant="default" onClick={previewLostBoard} fullWidth>
					View board
				</Button>
				<Button onClick={playAgain} fullWidth>
					Play again
				</Button>
			</Stack>
		</Modal>
	);
}