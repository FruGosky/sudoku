import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Modal, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export function GameOverModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'gameOver');
	const playAgain = useSudokuStore((s) => s.playAgain);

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
				<Text size="sm" c="dimmed">
					Three mistakes — try another puzzle.
				</Text>
				<Button onClick={playAgain} fullWidth>
					Play again
				</Button>
			</Stack>
		</Modal>
	);
}