import { usePwaInstall } from '@/pwa/usePwaInstall';
import { Button, Paper, Text } from '@mantine/core';

export function InstallAppHomeSection() {
	const { showInstallOffer, canPromptInstall, isIosSafari, promptInstall } =
		usePwaInstall();

	if (!showInstallOffer) return null;

	return (
		<Paper className="home-screen__install" radius="lg" withBorder p="md">
			<Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={6}>
				Install app
			</Text>
			{isIosSafari ? (
				<Text size="sm" c="dimmed">
					Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong> to
					install Sudoku on this device.
				</Text>
			) : canPromptInstall ? (
				<>
					<Text size="sm" c="dimmed" mb="sm">
						Add Sudoku to your home screen for quick access and offline play.
					</Text>
					<Button
						variant="light"
						fullWidth
						onClick={() => {
							void promptInstall();
						}}
					>
						Install app
					</Button>
				</>
			) : (
				<Text size="sm" c="dimmed">
					Use your browser menu (usually ⋮ or Share) and choose{' '}
					<strong>Install app</strong> when available.
				</Text>
			)}
		</Paper>
	);
}