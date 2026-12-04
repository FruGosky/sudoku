import { useElapsedMs } from '@hooks/useElapsedMs';
import { formatElapsed } from '@utils/formatElapsed';
import { Group, Text } from '@mantine/core';

export function ElapsedTimeStat() {
	const elapsedMs = useElapsedMs();

	return (
		<Group
			gap="xs"
			justify="center"
			align="baseline"
			className="elapsed-time-stat"
		>
			<Text size="sm" c="dimmed">
				Time
			</Text>
			<Text size="sm" fw={700} className="game-timer game-timer--stat">
				{formatElapsed(elapsedMs)}
			</Text>
		</Group>
	);
}