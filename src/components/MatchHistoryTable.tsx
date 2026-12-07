import { formatGameModeLine } from '@/constants/gameLabels';
import { IconCheck, IconPlay, IconShare } from '@icons/UiIcons';
import { buildReplayShareUrl, replayShareId } from '@matchHistory/replayUrl';
import type { MatchHistoryEntry } from '@matchHistory/types';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { ActionIcon, Group, Table, Text, Tooltip } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

type Props = {
	entries: MatchHistoryEntry[];
	maxHeight?: number;
	emptyMessage?: string;
	onReplay?: (entry: MatchHistoryEntry) => void;
};

const COPY_FEEDBACK_MS = 2000;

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

function MatchHistoryRowActions({
	entry,
	onReplay,
}: {
	entry: MatchHistoryEntry;
	onReplay: (entry: MatchHistoryEntry) => void;
}) {
	const [linkCopied, setLinkCopied] = useState(false);
	const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const canReplay = entry.puzzleSnapshot !== null;
	const shareId = replayShareId(entry);

	useEffect(() => {
		return () => {
			if (copyResetRef.current !== null) {
				clearTimeout(copyResetRef.current);
			}
		};
	}, []);

	if (!canReplay) {
		return null;
	}

	const handleShareClick = async () => {
		if (!shareId) return;
		const ok = await copyReplayLink(shareId);
		if (!ok) return;
		if (copyResetRef.current !== null) {
			clearTimeout(copyResetRef.current);
		}
		setLinkCopied(true);
		copyResetRef.current = setTimeout(() => {
			setLinkCopied(false);
			copyResetRef.current = null;
		}, COPY_FEEDBACK_MS);
	};

	return (
		<Group gap={4} justify="flex-end" wrap="nowrap">
			<Tooltip label="Replay" withArrow>
				<ActionIcon
					variant="subtle"
					color="blue"
					size="md"
					aria-label="Replay"
					onClick={() => onReplay(entry)}
				>
					<IconPlay width={18} height={18} />
				</ActionIcon>
			</Tooltip>
			{shareId ? (
				<Tooltip
					label={linkCopied ? 'Copied to clipboard' : 'Copy share link'}
					withArrow
					opened={linkCopied ? true : undefined}
				>
					<ActionIcon
						variant="subtle"
						color={linkCopied ? 'teal' : 'gray'}
						size="md"
						aria-label={
							linkCopied ? 'Share link copied' : 'Copy share link'
						}
						onClick={() => void handleShareClick()}
					>
						{linkCopied ? (
							<IconCheck width={18} height={18} />
						) : (
							<IconShare width={18} height={18} />
						)}
					</ActionIcon>
				</Tooltip>
			) : (
				<Tooltip
					label="Sign in and sync to get a shareable link"
					withArrow
				>
					<ActionIcon
						variant="subtle"
						size="md"
						aria-label="Share link unavailable"
						disabled
					>
						<IconShare width={18} height={18} />
					</ActionIcon>
				</Tooltip>
			)}
		</Group>
	);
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
	const scoreText = (entry: MatchHistoryEntry) =>
		entry.score !== null ? formatScorePoints(entry.score.finalScore) : '—';

	return (
		<Table.ScrollContainer
			minWidth={0}
			maxHeight={maxHeight}
			className="match-history-table__scroll"
		>
			<Table
				withTableBorder
				className={
					showActions
						? 'match-history-table match-history-table--with-actions'
						: 'match-history-table'
				}
			>
				<Table.Tbody>
					{entries.map((entry) => {
						const finishedLabel = formatMatchFinishedAt(entry.finishedAt);
						const modeLabel = formatGameModeLine(
							entry.gameVariant,
							entry.difficulty,
						);
						return (
							<Table.Tr key={entry.id}>
								<Table.Td className="match-history-table__game-col">
									<Text size="sm" fw={500} className="match-history-table__mode">
										{modeLabel}
									</Text>
									<Text
										size="xs"
										c="dimmed"
										className="match-history-table__when--inline"
									>
										{finishedLabel}
									</Text>
								</Table.Td>
								<Table.Td
									ta="right"
									ff="monospace"
									className="match-history-table__stats-col"
								>
									<Text size="sm" fw={600} component="div">
										{scoreText(entry)}
									</Text>
									<Text
										size="xs"
										component="div"
										c="dimmed"
										className="match-history-table__time--inline"
									>
										{formatElapsed(entry.elapsedMs)}
									</Text>
								</Table.Td>
								{showActions ? (
									<Table.Td
										ta="right"
										className="match-history-table__actions-col"
									>
										<MatchHistoryRowActions
											entry={entry}
											onReplay={onReplay!}
										/>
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