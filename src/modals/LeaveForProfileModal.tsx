import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Group, Modal, Stack, Text, Title } from '@mantine/core';

export function LeaveForProfileModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'leaveForProfile');
	const cancelLeaveForProfile = useSudokuStore((s) => s.cancelLeaveForProfile);
	const confirmLeaveForProfile = useSudokuStore(
		(s) => s.confirmLeaveForProfile,
	);

	return (
		<Modal
			opened={opened}
			onClose={cancelLeaveForProfile}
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
						Your current progress will be lost if you open this profile.
					</Text>
				</Stack>
				<Group grow>
					<Button variant="default" onClick={cancelLeaveForProfile}>
						Keep playing
					</Button>
					<Button color="red" onClick={() => confirmLeaveForProfile()}>
						Leave &amp; open profile
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}