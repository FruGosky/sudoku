import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';

export function ContinueGameModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'continue');
	const continueSavedGame = useSudokuStore((s) => s.continueSavedGame);
	const discardSaveAndNewGame = useSudokuStore((s) => s.discardSaveAndNewGame);

	return (
		<Modal
			opened={opened}
			onClose={continueSavedGame}
			title="Saved game"
			centered
			closeOnClickOutside={false}
			closeOnEscape={false}
			withCloseButton={false}
		>
			<Stack gap="md">
				<Text size="sm">You have a game in progress. Continue or start fresh?</Text>
				<Group grow>
					<Button variant="light" onClick={discardSaveAndNewGame}>
						Start fresh
					</Button>
					<Button onClick={continueSavedGame}>Continue</Button>
				</Group>
			</Stack>
		</Modal>
	);
}