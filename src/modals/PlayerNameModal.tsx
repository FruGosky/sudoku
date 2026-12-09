import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import {
	isDisplayNameUnchanged,
	saveDisplayName,
} from '@/player/saveDisplayName';
import { PLAYER_NAME_MAX_LENGTH, usePlayerName } from '@/player/playerName';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Modal, Stack, Text, TextInput, Title } from '@mantine/core';
import { useEffect, useState } from 'react';

type Props = {
	editOpen: boolean;
	onEditClose: () => void;
};

export function PlayerNameModal({ editOpen, onEditClose }: Props) {
	const storedName = usePlayerName();
	const { user } = useAuth();
	const { profile, needsUsername, needsPrivacyAcceptance } =
		useAccountProfile();
	const gameModal = useSudokuStore((s) => s.openedModal);
	const isFirstSetup = storedName === null && !needsUsername;
	const gateClear = gameModal === null;
	const accountSetup =
		needsUsername &&
		!needsPrivacyAcceptance &&
		gateClear &&
		!editOpen;
	const opened = (isFirstSetup && gateClear) || editOpen || accountSetup;

	const [draft, setDraft] = useState('');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!opened) return;
		setDraft(
			profile?.username_chosen
				? profile.display_name
				: (storedName ?? ''),
		);
		setError(null);
	}, [opened, storedName, profile?.display_name, profile?.username_chosen]);

	function handleClose(): void {
		if ((isFirstSetup && !editOpen) || accountSetup) return;
		onEditClose();
	}

	async function handleSave(): Promise<void> {
		const baseline = profile?.username_chosen
			? profile.display_name
			: storedName;
		if (
			editOpen &&
			baseline &&
			isDisplayNameUnchanged(draft, baseline)
		) {
			onEditClose();
			return;
		}
		const result = await saveDisplayName(draft, { signedIn: user !== null });
		if (!result.ok) {
			setError(result.error);
			return;
		}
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
			closeOnClickOutside={(!isFirstSetup && !accountSetup) || editOpen}
			closeOnEscape={(!isFirstSetup && !accountSetup) || editOpen}
		>
			<Stack gap="md" className="player-name-modal">
				<Stack gap={4}>
					<Title order={3}>
						{accountSetup
							? 'Choose your username'
							: isFirstSetup && !editOpen
								? 'Choose your name'
								: 'Change name'}
					</Title>
					<Text size="sm" c="dimmed">
						{accountSetup
							? 'This is your public name on the global scoreboard — not your Google name.'
							: isFirstSetup && !editOpen
								? 'This name will appear on the leaderboard when you save a score.'
								: 'Up to 20 characters. Everyone will see this on the leaderboard.'}
					</Text>
				</Stack>
				<TextInput
					label={user ? 'Username' : 'Player name'}
					placeholder={user ? 'Pick a username' : 'Your name'}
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
				<Button onClick={() => void handleSave()} fullWidth>
					{accountSetup || (isFirstSetup && !editOpen)
						? 'Save username'
						: 'Save name'}
				</Button>
			</Stack>
		</Modal>
	);
}