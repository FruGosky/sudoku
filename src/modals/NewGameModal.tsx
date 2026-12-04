import { useSudokuStore } from '@stores/useSudokuStore';
import type { Difficulty, GameVariant } from '@/types/game.types';
import {
	Button,
	Group,
	Modal,
	SegmentedControl,
	Stack,
	Text,
	Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';

const VARIANTS: { value: GameVariant; label: string }[] = [
	{ value: 'classic', label: 'Classic' },
	{ value: 'killer', label: 'Killer' },
];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
	{ value: 'easy', label: 'Easy' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'hard', label: 'Hard' },
];

export function NewGameModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'newGame');
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);
	const closeModal = useSudokuStore((s) => s.closeModal);
	const confirmNewGame = useSudokuStore((s) => s.confirmNewGame);
	const [pickedDiff, setPickedDiff] = useState<Difficulty>(difficulty);
	const [pickedVariant, setPickedVariant] = useState<GameVariant>(gameVariant);

	useEffect(() => {
		if (opened) {
			setPickedDiff(difficulty);
			setPickedVariant(gameVariant);
		}
	}, [opened, difficulty, gameVariant]);

	return (
		<Modal
			opened={opened}
			onClose={closeModal}
			centered
			withCloseButton={false}
			closeOnClickOutside
			closeOnEscape
			title={null}
			padding="lg"
		>
			<Stack gap="lg" className="new-game-modal">
				<Stack gap={4}>
					<Title order={3}>Start a new game?</Title>
					<Text size="sm" c="dimmed">
						Your current progress will be lost.
					</Text>
				</Stack>

				<Stack gap="xs" className="new-game-modal__section">
					<Text
						component="span"
						size="xs"
						fw={700}
						tt="uppercase"
						c="dimmed"
						className="new-game-modal__label"
					>
						Game mode
					</Text>
					<SegmentedControl
						className="new-game-modal__mode"
						fullWidth
						size="md"
						value={pickedVariant}
						onChange={(value) => setPickedVariant(value as GameVariant)}
						data={VARIANTS}
					/>
					<Text size="xs" c="dimmed">
						{pickedVariant === 'classic'
							? 'Standard sudoku — fill the grid with givens only.'
							: 'Killer sudoku — cages with sums, fewer givens.'}
					</Text>
				</Stack>

				<Stack gap="xs" className="new-game-modal__section">
					<Text
						component="span"
						size="xs"
						fw={700}
						tt="uppercase"
						c="dimmed"
						className="new-game-modal__label"
					>
						Difficulty
					</Text>
					<Stack gap="xs" className="new-game-modal__difficulty">
						{DIFFICULTIES.map((item) => (
							<Button
								key={item.value}
								size="sm"
								fullWidth
								variant={pickedDiff === item.value ? 'filled' : 'outline'}
								onClick={() => setPickedDiff(item.value)}
							>
								{item.label}
							</Button>
						))}
					</Stack>
				</Stack>

				<Group grow mt="xs">
					<Button variant="default" onClick={closeModal}>
						Keep playing
					</Button>
					<Button
						color="red"
						onClick={() => confirmNewGame(pickedDiff, pickedVariant)}
					>
						New game
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}