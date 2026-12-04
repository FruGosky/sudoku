import { useSudokuStore } from '@stores/useSudokuStore';
import type { Difficulty } from '@/types/game.types';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { useEffect, useState } from 'react';

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
	{ value: 'easy', label: 'Easy' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'hard', label: 'Hard' },
];

export function NewGameModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'newGame');
	const difficulty = useSudokuStore((s) => s.difficulty);
	const closeModal = useSudokuStore((s) => s.closeModal);
	const confirmNewGame = useSudokuStore((s) => s.confirmNewGame);
	const [picked, setPicked] = useState<Difficulty>(difficulty);

	useEffect(() => {
		if (opened) setPicked(difficulty);
	}, [opened, difficulty]);

	return (
		<Modal
			opened={opened}
			onClose={closeModal}
			centered
			withCloseButton={false}
			closeOnClickOutside
			closeOnEscape
		>
			<Stack gap="md">
				<Text size="sm" c="dimmed">
					Starting a new game will lose your current progress.
				</Text>
				<Stack gap="xs">
					{DIFFICULTIES.map((item) => (
						<Button
							key={item.value}
							fullWidth
							variant={picked === item.value ? 'filled' : 'outline'}
							onClick={() => setPicked(item.value)}
						>
							{item.label}
						</Button>
					))}
				</Stack>
				<Group grow>
					<Button variant="light" onClick={closeModal}>
						Continue playing
					</Button>
					<Button color="red" onClick={() => confirmNewGame(picked)}>
						New game
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}