import { formatGameModeLine } from '@/constants/gameLabels';
import { buildReplayShareUrl, replayShareId } from '@matchHistory/replayUrl';
import type { MatchHistoryEntry } from '@matchHistory/types';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { Button, Group, Table, Text, Tooltip } from '@mantine/core';

type Props = {
	entries: MatchHistoryEntry[];
	maxHeight?: number;
	emptyMessage?: string;
	onReplay?: (entry: MatchHistoryEntry) => void;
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

async function copyReplayLink(shareId: string): Promise<boolean> {
	const url = buildReplayShareUrl(shareId);
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(url);
			return true;
		}
	} catch {
		/* fall through */
	}
	return false;
}

export function MatchHistoryTable({
	entries,
	maxHeight = 360,
	emptyMessage = 'No finished games yet. Complete a puzzle to see it here.',
	onReplay,
}: Props) {
	if (entries.length === 0) {
		return (
			<Text size="sm" c="dimmed" ta="center" py="md">
				{emptyMessage}
			</Text>
		);
	}

	const showActions = Boolean(onReplay);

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
						{showActions ? <Table.Th ta="right"> </Table.Th> : null}
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{entries.map((entry) => {
						const canReplay = entry.puzzleSnapshot !== null;
						const shareId = replayShareId(entry);
						return (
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
								{showActions ? (
									<Table.Td ta="right">
										<Group gap={6} justify="flex-end" wrap="nowrap">
											{canReplay ? (
												<Button
													size="compact-xs"
													variant="light"
													onClick={() => onReplay?.(entry)}
												>
													Play
												</Button>
											) : null}
											{canReplay && shareId ? (
												<Tooltip label="Copy share link" withArrow>
													<Button
														size="compact-xs"
														variant="subtle"
														onClick={() => void copyReplayLink(shareId)}
													>
														Share
													</Button>
												</Tooltip>
											) : canReplay ? (
												<Tooltip
													label="Sign in and sync to get a shareable link"
													withArrow
												>
													<Button
														size="compact-xs"
														variant="subtle"
														disabled
													>
														Share
													</Button>
												</Tooltip>
											) : null}
										</Group>
									</Table.Td>
								) : null}
							</Table.Tr>
						);
					})}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	);
}