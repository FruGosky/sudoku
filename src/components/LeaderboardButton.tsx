import { IconTrophy } from '@icons/UiIcons';
import { ActionIcon, Tooltip } from '@mantine/core';

type Props = {
	onOpen: () => void;
};

export function LeaderboardButton({ onOpen }: Props) {
	return (
		<Tooltip label="Leaderboard" withArrow>
			<ActionIcon
				variant="light"
				size="lg"
				onClick={onOpen}
				aria-label="Leaderboard"
			>
				<IconTrophy />
			</ActionIcon>
		</Tooltip>
	);
}