import { signInWithGoogle } from '@/cloud/auth/session';
import { useAuth } from '@/cloud/auth/useAuth';
import { Button, Divider, Text } from '@mantine/core';
import { useState } from 'react';

type Props = {
	onOpenEmailAuth: () => void;
};

export function AccountAuthCard({ onOpenEmailAuth }: Props) {
	const { configured, ready, user } = useAuth();
	const [authError, setAuthError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	if (!configured || user) return null;

	if (!ready) {
		return (
			<Text size="sm" c="dimmed">
				Checking account…
			</Text>
		);
	}

	return (
		<div className="home-screen__auth">
			<Text size="sm" c="dimmed" className="home-screen__auth-lede">
				Sign in to appear on the global scoreboard and sync match history.
			</Text>
			<Button
				variant="light"
				fullWidth
				loading={busy}
				onClick={() => {
					setBusy(true);
					setAuthError(null);
					void signInWithGoogle().then(({ error }) => {
						setBusy(false);
						if (error) setAuthError(error);
					});
				}}
			>
				Continue with Google
			</Button>
			<Divider label="or" labelPosition="center" />
			<Button variant="default" fullWidth onClick={onOpenEmailAuth}>
				Sign in with email
			</Button>
			{authError ? (
				<Text size="sm" c="red">
					{authError}
				</Text>
			) : null}
		</div>
	);
}