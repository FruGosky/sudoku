import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Group, Modal, Stack, Text, Title } from '@mantine/core';

export function LeaveHomeModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'leaveHome');
	const closeModal = useSudokuStore((s) => s.closeModal);
	const confirmLeaveHome = useSudokuStore((s) => s.confirmLeaveHome);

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
			<Stack gap="lg">
				<Stack gap={4}>
					<Title order={3}>Leave this game?</Title>
					<Text size="sm" c="dimmed">
						Your current progress will be lost and you will return to the home
						screen.
					</Text>
				</Stack>
				<Group grow>
					<Button variant="default" onClick={closeModal}>
						Keep playing
					</Button>
					<Button color="red" onClick={() => confirmLeaveHome()}>
						Leave game
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}