import { useElapsedMs } from '@hooks/useElapsedMs';
import { formatElapsed } from '@utils/formatElapsed';
import { Text } from '@mantine/core';

export function GameTimer() {
	const elapsedMs = useElapsedMs();

	return (
		<Text
			size="sm"
			fw={600}
			className="game-timer"
			aria-live="polite"
			aria-label={`Elapsed time ${formatElapsed(elapsedMs)}`}
		>
			{formatElapsed(elapsedMs)}
		</Text>
	);
}