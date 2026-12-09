import { useAuth } from '@/cloud/auth/useAuth';
import { Button, Text } from '@mantine/core';

type Props = {
	onOpenAccountAuth: () => void;
};

export function AccountAuthCard({ onOpenAccountAuth }: Props) {
	const { configured, ready, user } = useAuth();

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
			<Button variant="light" fullWidth onClick={onOpenAccountAuth}>
				Log in or register
			</Button>
		</div>
	);
}