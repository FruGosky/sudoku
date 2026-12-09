import {
	completePasswordRecovery,
	requestPasswordResetEmail,
	signInWithEmail,
	signInWithGoogle,
	signUpWithEmail,
} from '@/cloud/auth/session';
import {
	validateAuthEmail,
	validateAuthPassword,
	validateAuthPasswordConfirm,
} from '@/cloud/auth/validateEmailAuth';
import { PrivacyPolicyConsent } from '@components/PrivacyPolicyConsent';
import { acceptCurrentPrivacyPolicy } from '@/cloud/profiles';
import { patchAccountProfile } from '@/cloud/profileStore';
import { useAuth } from '@/cloud/auth/useAuth';
import { cloudSync } from '@/cloud/sync/cloudSync';
import {
	Anchor,
	Button,
	Divider,
	Group,
	Modal,
	PasswordInput,
	Stack,
	Text,
	TextInput,
	Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';

type Mode = 'signIn' | 'signUp' | 'forgot' | 'recovery';

type Props = {
	opened: boolean;
	onClose: () => void;
	initialMode?: Exclude<Mode, 'recovery' | 'forgot'>;
};

export function EmailAuthModal({
	opened,
	onClose,
	initialMode = 'signIn',
}: Props) {
	const { passwordRecovery, user } = useAuth();
	const [mode, setMode] = useState<Mode>(initialMode);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [passwordConfirm, setPasswordConfirm] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [privacyAccepted, setPrivacyAccepted] = useState(false);
	const [privacyConsentError, setPrivacyConsentError] = useState<
		string | null
	>(null);

	const effectiveMode: Mode = passwordRecovery ? 'recovery' : mode;
	const canDismiss = effectiveMode !== 'recovery';
	const needsPrivacyConsent = effectiveMode === 'signUp';

	useEffect(() => {
		if (!opened) return;
		setMode(initialMode);
		setError(null);
		setNotice(null);
		setPrivacyAccepted(false);
		setPrivacyConsentError(null);
	}, [opened, initialMode]);

	useEffect(() => {
		if (passwordRecovery) {
			setError(null);
			setNotice(null);
		}
	}, [passwordRecovery]);

	function resetFields(): void {
		setPassword('');
		setPasswordConfirm('');
		setError(null);
		setNotice(null);
	}

	function switchMode(next: Mode): void {
		setMode(next);
		resetFields();
		if (next !== 'signUp') {
			setPrivacyAccepted(false);
			setPrivacyConsentError(null);
		}
	}

	function ensurePrivacyAccepted(): boolean {
		if (!needsPrivacyConsent || privacyAccepted) return true;
		setPrivacyConsentError('You must accept the Privacy Policy to continue.');
		return false;
	}

	async function handleSignIn(): Promise<void> {
		const emailError = validateAuthEmail(email);
		if (emailError) {
			setError(emailError);
			return;
		}
		const passwordError = validateAuthPassword(password);
		if (passwordError) {
			setError(passwordError);
			return;
		}
		setBusy(true);
		setError(null);
		const { error: signInError } = await signInWithEmail(email, password);
		setBusy(false);
		if (signInError) {
			setError(signInError);
			return;
		}
		onClose();
	}

	async function handleSignUp(): Promise<void> {
		if (!ensurePrivacyAccepted()) return;
		const emailError = validateAuthEmail(email);
		if (emailError) {
			setError(emailError);
			return;
		}
		const passwordError = validateAuthPassword(password);
		if (passwordError) {
			setError(passwordError);
			return;
		}
		const confirmError = validateAuthPasswordConfirm(
			password,
			passwordConfirm,
		);
		if (confirmError) {
			setError(confirmError);
			return;
		}
		setBusy(true);
		setError(null);
		const result = await signUpWithEmail(email, password);
		setBusy(false);
		if (!result.ok) {
			setError(result.error);
			return;
		}
		if (result.needsEmailConfirmation) {
			setNotice(
				'Check your email for a confirmation link, then sign in here.',
			);
			switchMode('signIn');
			return;
		}
		const accepted = await acceptCurrentPrivacyPolicy();
		if (accepted) {
			patchAccountProfile(accepted);
			void cloudSync.onAuthChange();
		}
		onClose();
	}

	async function handleForgot(): Promise<void> {
		const emailError = validateAuthEmail(email);
		if (emailError) {
			setError(emailError);
			return;
		}
		setBusy(true);
		setError(null);
		const { error: resetError } = await requestPasswordResetEmail(email);
		setBusy(false);
		if (resetError) {
			setError(resetError);
			return;
		}
		setNotice(
			'If an account exists for that email, we sent a reset link.',
		);
	}

	async function handleRecovery(): Promise<void> {
		const passwordError = validateAuthPassword(password);
		if (passwordError) {
			setError(passwordError);
			return;
		}
		const confirmError = validateAuthPasswordConfirm(
			password,
			passwordConfirm,
		);
		if (confirmError) {
			setError(confirmError);
			return;
		}
		setBusy(true);
		setError(null);
		const { error: updateError } = await completePasswordRecovery(password);
		setBusy(false);
		if (updateError) {
			setError(updateError);
			return;
		}
		setNotice('Password updated. You are signed in.');
		onClose();
	}

	function handleClose(): void {
		if (!canDismiss) return;
		onClose();
	}

	const title =
		effectiveMode === 'signUp'
			? 'Create account'
			: effectiveMode === 'forgot'
				? 'Reset password'
				: effectiveMode === 'recovery'
					? 'Choose a new password'
					: 'Log in or register';

	return (
		<Modal
			opened={opened || passwordRecovery}
			onClose={handleClose}
			title={null}
			centered
			padding="lg"
			closeOnClickOutside={canDismiss}
			closeOnEscape={canDismiss}
			withCloseButton={canDismiss}
		>
			<Stack gap="md" className="email-auth-modal">
				<Stack gap={4}>
					<Title order={3}>{title}</Title>
					{effectiveMode === 'recovery' ? (
						<Text size="sm" c="dimmed">
							Pick a new password for your account.
						</Text>
					) : effectiveMode === 'forgot' ? (
						<Text size="sm" c="dimmed">
							We&apos;ll email you a link to choose a new password.
						</Text>
					) : (
						<Text size="sm" c="dimmed">
							Sync scores and match history across devices.
						</Text>
					)}
				</Stack>

				{needsPrivacyConsent ? (
					<PrivacyPolicyConsent
						checked={privacyAccepted}
						onChange={(next) => {
							setPrivacyAccepted(next);
							if (next) setPrivacyConsentError(null);
						}}
						disabled={busy}
						error={privacyConsentError}
					/>
				) : null}

				{effectiveMode !== 'recovery' ? (
					<TextInput
						label="Email"
						type="email"
						autoComplete="email"
						value={email}
						onChange={(e) => setEmail(e.currentTarget.value)}
						disabled={busy}
					/>
				) : null}

				{effectiveMode !== 'forgot' ? (
					<PasswordInput
						label={
							effectiveMode === 'recovery'
								? 'New password'
								: 'Password'
						}
						autoComplete={
							effectiveMode === 'signUp' || effectiveMode === 'recovery'
								? 'new-password'
								: 'current-password'
						}
						value={password}
						onChange={(e) => setPassword(e.currentTarget.value)}
						disabled={busy}
					/>
				) : null}

				{effectiveMode === 'signUp' || effectiveMode === 'recovery' ? (
					<PasswordInput
						label="Confirm password"
						autoComplete="new-password"
						value={passwordConfirm}
						onChange={(e) => setPasswordConfirm(e.currentTarget.value)}
						disabled={busy}
					/>
				) : null}

				{effectiveMode === 'signIn' ? (
					<Group justify="flex-end">
						<Anchor
							component="button"
							type="button"
							size="sm"
							onClick={() => switchMode('forgot')}
						>
							Forgot password?
						</Anchor>
					</Group>
				) : null}

				{error ? (
					<Text size="sm" c="red">
						{error}
					</Text>
				) : null}
				{notice ? (
					<Text size="sm" c="teal">
						{notice}
					</Text>
				) : null}

				<Button
					fullWidth
					loading={busy}
					onClick={() => {
						if (effectiveMode === 'signUp') void handleSignUp();
						else if (effectiveMode === 'forgot') void handleForgot();
						else if (effectiveMode === 'recovery') void handleRecovery();
						else void handleSignIn();
					}}
				>
					{effectiveMode === 'signUp'
						? 'Create account'
						: effectiveMode === 'forgot'
							? 'Send reset link'
							: effectiveMode === 'recovery'
								? 'Save password'
								: 'Sign in'}
				</Button>

				{effectiveMode === 'signIn' || effectiveMode === 'signUp' ? (
					<Text size="sm" ta="center">
						{effectiveMode === 'signIn' ? (
							<>
								New here?{' '}
								<Anchor
									component="button"
									type="button"
									onClick={() => switchMode('signUp')}
								>
									Create account
								</Anchor>
							</>
						) : (
							<>
								Already have an account?{' '}
								<Anchor
									component="button"
									type="button"
									onClick={() => switchMode('signIn')}
								>
									Sign in
								</Anchor>
							</>
						)}
					</Text>
				) : null}

				{effectiveMode === 'forgot' ? (
					<Anchor
						component="button"
						type="button"
						size="sm"
						ta="center"
						onClick={() => switchMode('signIn')}
					>
						Back to sign in
					</Anchor>
				) : null}

				{effectiveMode !== 'recovery' && effectiveMode !== 'forgot' ? (
					<>
						<Divider label="or" labelPosition="center" />
						<Button
							variant="light"
							fullWidth
							loading={busy}
							disabled={user !== null}
							onClick={() => {
								if (!ensurePrivacyAccepted()) return;
								setBusy(true);
								setError(null);
								void signInWithGoogle().then(({ error: googleError }) => {
									setBusy(false);
									if (googleError) setError(googleError);
								});
							}}
						>
							Continue with Google
						</Button>
					</>
				) : null}
			</Stack>
		</Modal>
	);
}