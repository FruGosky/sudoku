import { formatGameModeLine } from '@/constants/gameLabels';
import type { MatchHistoryEntry } from '@matchHistory/types';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { Table, Text } from '@mantine/core';

type Props = {
	entries: MatchHistoryEntry[];
	maxHeight?: number;
	emptyMessage?: string;
};

export function formatMatchFinishedAt(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return '—';
	return date.toLocaleString(undefined, {
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
	});
}

export function MatchHistoryTable({
	entries,
	maxHeight = 360,
	emptyMessage = 'No finished games yet. Complete a puzzle to see it here.',
}: Props) {
	if (entries.length === 0) {
		return (
			<Text size="sm" c="dimmed" ta="center" py="md">
				{emptyMessage}
			</Text>
		);
	}

	return (
		<Table.ScrollContainer minWidth={320} maxHeight={maxHeight}>
			<Table
				striped
				highlightOnHover
				withTableBorder
				className="match-history-table"
			>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>When</Table.Th>
						<Table.Th>Game</Table.Th>
						<Table.Th ta="right">Score</Table.Th>
						<Table.Th ta="right">Time</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{entries.map((entry) => (
						<Table.Tr key={entry.id}>
							<Table.Td>
								<Text size="sm">
									{formatMatchFinishedAt(entry.finishedAt)}
								</Text>
							</Table.Td>
							<Table.Td>
								<Text size="sm">
									{formatGameModeLine(
										entry.gameVariant,
										entry.difficulty,
									)}
								</Text>
							</Table.Td>
							<Table.Td ta="right" ff="monospace">
								{entry.score !== null
									? formatScorePoints(entry.score.finalScore)
									: '—'}
							</Table.Td>
							<Table.Td ta="right" ff="monospace">
								{formatElapsed(entry.elapsedMs)}
							</Table.Td>
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	);
}