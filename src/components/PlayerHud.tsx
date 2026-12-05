import { PlayerLives } from '@components/PlayerLives';
import { usePlayerName } from '@/player/playerName';
import { Stack, Text, UnstyledButton } from '@mantine/core';

type Props = {
	onEditName: () => void;
};

export function PlayerHud({ onEditName }: Props) {
	const name = usePlayerName();

	return (
		<Stack gap={2} className="game-mode-block player-hud">
			{name ? (
				<UnstyledButton
					type="button"
					className="player-hud__name"
					onClick={onEditName}
					aria-label={`${name}. Tap to change name.`}
				>
					<Text size="sm" fw={700} className="player-hud__name-text">
						{name}
					</Text>
				</UnstyledButton>
			) : null}
			<PlayerLives />
		</Stack>
	);
}