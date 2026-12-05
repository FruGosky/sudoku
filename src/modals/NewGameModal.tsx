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
	{ value: 'extreme', label: 'Extreme' },
];

export function NewGameModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'newGame');
	const gameStatus = useSudokuStore((s) => s.gameStatus);
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);
	const closeModal = useSudokuStore((s) => s.closeModal);
	const confirmNewGame = useSudokuStore((s) => s.confirmNewGame);
	const abandoningRun = gameStatus === 'playing';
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
					<Title order={3}>
						{abandoningRun ? 'Start a new game?' : 'New game'}
					</Title>
					<Text size="sm" c="dimmed">
						{abandoningRun
							? 'Your current progress will be lost.'
							: 'Choose mode and difficulty for your next puzzle.'}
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
						{DIFFICULTIES.map((item) => {
							const selected = pickedDiff === item.value;
							return (
								<Button
									key={item.value}
									size="sm"
									fullWidth
									variant={selected ? 'filled' : 'outline'}
									aria-pressed={selected}
									className={`new-game-modal__difficulty-btn new-game-modal__difficulty-btn--${item.value}${
										selected ? ' new-game-modal__difficulty-btn--selected' : ''
									}`}
									onClick={() => setPickedDiff(item.value)}
								>
									{item.label}
								</Button>
							);
						})}
					</Stack>
				</Stack>

				{abandoningRun ? (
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
				) : (
					<Button
						mt="xs"
						fullWidth
						onClick={() => confirmNewGame(pickedDiff, pickedVariant)}
					>
						Start game
					</Button>
				)}
			</Stack>
		</Modal>
	);
}