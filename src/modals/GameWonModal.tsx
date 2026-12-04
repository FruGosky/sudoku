import { ElapsedTimeStat } from '@components/ElapsedTimeStat';
import { formatGameModeLine } from '@/constants/gameLabels';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Modal, Stack, Text, Title } from '@mantine/core';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

export function GameWonModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'gameWon');
	const playAgain = useSudokuStore((s) => s.playAgain);
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);

	useEffect(() => {
		if (!opened) return;

		const duration = 2200;
		const end = Date.now() + duration;

		const frame = () => {
			confetti({
				particleCount: 3,
				angle: 60,
				spread: 55,
				origin: { x: 0, y: 0.65 },
				zIndex: 10000,
			});
			confetti({
				particleCount: 3,
				angle: 120,
				spread: 55,
				origin: { x: 1, y: 0.65 },
				zIndex: 10000,
			});
			if (Date.now() < end) requestAnimationFrame(frame);
		};

		frame();
	}, [opened]);

	return (
		<Modal
			opened={opened}
			onClose={() => {}}
			centered
			withCloseButton={false}
			closeOnClickOutside={false}
			closeOnEscape={false}
		>
			<Stack gap="md" align="center">
				<Title order={3}>You won!</Title>
				<Text size="sm" fw={600}>
					{formatGameModeLine(gameVariant, difficulty)}
				</Text>
				<Text size="sm" c="dimmed">
					Great solve.
				</Text>
				<ElapsedTimeStat />
				<Button onClick={playAgain} fullWidth>
					Play again
				</Button>
			</Stack>
		</Modal>
	);
}