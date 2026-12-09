import { signOut } from '@/cloud/auth/session';
import { acceptCurrentPrivacyPolicy } from '@/cloud/profiles';
import { patchAccountProfile } from '@/cloud/profileStore';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import { PrivacyPolicyDocument } from '@/legal/PrivacyPolicyDocument';
import { cloudSync } from '@/cloud/sync/cloudSync';
import { useSudokuStore } from '@stores/useSudokuStore';
import {
	Box,
	Button,
	FocusTrapInitialFocus,
	Group,
	Modal,
	Stack,
	Text,
	Title,
} from '@mantine/core';
import { useState } from 'react';

export function PrivacyPolicyModal() {
	const { user } = useAuth();
	const { profile, needsPrivacyAcceptance } = useAccountProfile();
	const gameModal = useSudokuStore((s) => s.openedModal);
	const gateClear = gameModal === null;
	const opened =
		user !== null && profile !== null && needsPrivacyAcceptance && gateClear;

	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const isUpdate = profile?.privacy_policy_accepted_version !== null;

	async function handleAccept(): Promise<void> {
		setBusy(true);
		setError(null);
		const saved = await acceptCurrentPrivacyPolicy();
		setBusy(false);
		if (!saved) {
			setError('Could not save your acceptance. Try again.');
			return;
		}
		patchAccountProfile(saved);
		void cloudSync.onAuthChange();
	}

	return (
		<Modal
			opened={opened}
			onClose={() => {}}
			title={null}
			centered
			padding="lg"
			size="lg"
			withCloseButton={false}
			closeOnClickOutside={false}
			closeOnEscape={false}
			classNames={{ content: 'privacy-policy-modal__content' }}
		>
			<Stack gap="md" className="privacy-policy-modal">
				<FocusTrapInitialFocus />
				<Stack gap={4}>
					<Title order={3}>
						{isUpdate
							? 'We updated our Privacy Policy'
							: 'Accept the Privacy Policy'}
					</Title>
					<Text size="sm" c="dimmed">
						{isUpdate
							? 'Review the changes below. To keep using your account, accept the updated policy.'
							: 'To use your account (sync, leaderboard, profile), accept the policy below.'}
					</Text>
				</Stack>

				<Box className="privacy-policy-modal__scroll">
					<PrivacyPolicyDocument />
				</Box>

				{error ? (
					<Text size="sm" c="red">
						{error}
					</Text>
				) : null}

				<Group
					grow
					align="stretch"
					className="privacy-policy-modal__actions"
				>
					<Button
						variant="default"
						className="privacy-policy-modal__sign-out-btn"
						disabled={busy}
						onClick={() => {
							void signOut();
						}}
					>
						Sign out
					</Button>
					<Button
						className="privacy-policy-modal__accept-btn"
						loading={busy}
						onClick={() => void handleAccept()}
					>
						<span className="privacy-policy-modal__accept-label">
							<span>Accept</span>
							<span className="privacy-policy-modal__accept-policy">
								Privacy Policy
							</span>
						</span>
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}