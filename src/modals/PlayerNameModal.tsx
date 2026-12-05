import {
	normalizePlayerName,
	PLAYER_NAME_MAX_LENGTH,
	setPlayerName,
	usePlayerName,
} from '@/player/playerName';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Modal, Stack, Text, TextInput, Title } from '@mantine/core';
import { useEffect, useState } from 'react';

type Props = {
	editOpen: boolean;
	onEditClose: () => void;
};

export function PlayerNameModal({ editOpen, onEditClose }: Props) {
	const storedName = usePlayerName();
	const gameModal = useSudokuStore((s) => s.openedModal);
	const isFirstSetup = storedName === null;
	const gateClear = gameModal === null;
	const opened = (isFirstSetup && gateClear) || editOpen;

	const [draft, setDraft] = useState('');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!opened) return;
		setDraft(storedName ?? '');
		setError(null);
	}, [opened, storedName]);

	function handleClose(): void {
		if (isFirstSetup && !editOpen) return;
		onEditClose();
	}

	function handleSave(): void {
		const normalized = normalizePlayerName(draft);
		if (!normalized) {
			setError(
				`Enter 1–${PLAYER_NAME_MAX_LENGTH} characters (letters, numbers, spaces).`,
			);
			return;
		}
		setPlayerName(draft);
		onEditClose();
	}

	return (
		<Modal
			opened={opened}
			onClose={handleClose}
			title={null}
			centered
			padding="lg"
			withCloseButton={false}
			closeOnClickOutside={!isFirstSetup || editOpen}
			closeOnEscape={!isFirstSetup || editOpen}
		>
			<Stack gap="md" className="player-name-modal">
				<Stack gap={4}>
					<Title order={3}>
						{isFirstSetup && !editOpen ? 'Choose your name' : 'Change name'}
					</Title>
					<Text size="sm" c="dimmed">
						{isFirstSetup && !editOpen
							? 'This name will appear on the leaderboard when you save a score.'
							: 'Up to 20 characters. Everyone will see this on the leaderboard.'}
					</Text>
				</Stack>
				<TextInput
					label="Player name"
					placeholder="Your name"
					value={draft}
					onChange={(e) => {
						setDraft(e.currentTarget.value);
						setError(null);
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter') handleSave();
					}}
					maxLength={PLAYER_NAME_MAX_LENGTH}
					error={error}
					autoFocus
					data-autofocus
				/>
				<Button onClick={handleSave} fullWidth>
					{isFirstSetup && !editOpen ? 'Continue' : 'Save name'}
				</Button>
			</Stack>
		</Modal>
	);
}