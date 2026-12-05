import {
	DIFFICULTY_LABELS,
	DIFFICULTY_OPTIONS,
	formatGameModeLine,
	VARIANT_LABELS,
	GAME_VARIANT_OPTIONS,
} from '@/constants/gameLabels';
import { usePlayerName } from '@/player/playerName';
import type { Difficulty, GameVariant } from '@/types/game.types';
import { resolveProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import { useLeaderboardInfiniteScroll } from '@/cloud/hooks/useLeaderboardInfiniteScroll';
import { useLeaderboardViewportRows } from '@/cloud/hooks/useLeaderboardViewportRows';
import type { LeaderboardFilter } from '@leaderboard/index';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import {
	Anchor,
	Avatar,
	Box,
	Center,
	Group,
	Loader,
	Modal,
	NativeSelect,
	SegmentedControl,
	Stack,
	Table,
	Text,
} from '@mantine/core';
import { useMemo, useState } from 'react';

type Props = {
	opened: boolean;
	onClose: () => void;
	onOpenProfile?: (userId: string) => void;
};

const MODE_FILTER_OPTIONS: { value: GameVariant | 'all'; label: string }[] = [
	{ value: 'all', label: 'All' },
	...GAME_VARIANT_OPTIONS,
];

const DIFF_FILTER_OPTIONS: { value: Difficulty | 'all'; label: string }[] = [
	{ value: 'all', label: 'All' },
	...DIFFICULTY_OPTIONS,
];

const SCROLL_LOAD_THRESHOLD_PX = 64;

export function LeaderboardModal({ opened, onClose, onOpenProfile }: Props) {
	const playerName = usePlayerName();
	const { user } = useAuth();
	const { profile: accountProfile } = useAccountProfile();
	const selfAvatarUrl = user
		? resolveProfileAvatarUrl({ user, profile: accountProfile ?? null })
		: null;
	const [modeFilter, setModeFilter] = useState<GameVariant | 'all'>('all');
	const [diffFilter, setDiffFilter] = useState<Difficulty | 'all'>('all');
	const filter: LeaderboardFilter = useMemo(
		() => ({ gameVariant: modeFilter, difficulty: diffFilter }),
		[modeFilter, diffFilter],
	);
	const { tableMaxHeightPx } = useLeaderboardViewportRows();
	const {
		entries: sourceEntries,
		loading,
		loadingMore,
		hasMore,
		loadMore,
		isGlobal,
		isSignedIn,
	} = useLeaderboardInfiniteScroll(opened, filter);

	const rows = useMemo(() => {
		if (!opened) return [];
		let rank = 0;
		return sourceEntries.map((entry) => ({
			entry,
			displayRank: entry.excludedFromRank ? null : ++rank,
		}));
	}, [opened, sourceEntries]);

	const tryLoadMoreFromScroll = (scrollTop: number, clientHeight: number, scrollHeight: number) => {
		if (
			!hasMore ||
			loading ||
			loadingMore ||
			scrollHeight - scrollTop - clientHeight > SCROLL_LOAD_THRESHOLD_PX
		) {
			return;
		}
		loadMore();
	};

	return (
		<Modal
			opened={opened}
			onClose={onClose}
			title="Leaderboard"
			centered
			size="lg"
			removeScrollProps={{ allowPinchZoom: true }}
		>
			<Stack gap="md" className="leaderboard-modal">
				{!isGlobal ? (
					<Text size="sm" c="dimmed">
						This device only — connect Supabase to see global scores.
					</Text>
				) : !isSignedIn ? (
					<Text size="sm" c="dimmed">
						Global scores below. Your device scores appear with — in # until you
						sign in.
					</Text>
				) : null}
				<Stack gap={6} className="leaderboard-modal__filter">
					<Text size="xs" fw={600} tt="uppercase" c="dimmed">
						Mode
					</Text>
					<SegmentedControl
						fullWidth
						size="sm"
						value={modeFilter}
						onChange={(value) => {
							if (
								value === 'all' ||
								value === 'classic' ||
								value === 'killer'
							) {
								setModeFilter(value);
							}
						}}
						data={MODE_FILTER_OPTIONS}
					/>
				</Stack>

				<NativeSelect
					label="Difficulty"
					data={DIFF_FILTER_OPTIONS}
					value={diffFilter}
					onChange={(event) => {
						const value = event.currentTarget.value;
						if (
							value === 'all' ||
							value === 'easy' ||
							value === 'medium' ||
							value === 'hard' ||
							value === 'extreme'
						) {
							setDiffFilter(value);
						}
					}}
				/>

				{loading && rows.length === 0 ? (
					<Center py="lg">
						<Loader size="sm" />
					</Center>
				) : rows.length === 0 ? (
					<Text size="sm" c="dimmed" ta="center" py="md">
						No scores yet for this filter. Win a puzzle to appear here.
					</Text>
				) : (
					<Box
						className="leaderboard-table__scroll"
						style={{
							maxHeight: tableMaxHeightPx,
							overflow: 'auto',
							minWidth: 320,
						}}
						onScroll={(event) => {
							const el = event.currentTarget;
							tryLoadMoreFromScroll(
								el.scrollTop,
								el.clientHeight,
								el.scrollHeight,
							);
						}}
					>
						<Table
							striped
							highlightOnHover
							withTableBorder
							className="leaderboard-table"
						>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>#</Table.Th>
									<Table.Th>Player</Table.Th>
									<Table.Th>Mode</Table.Th>
									<Table.Th ta="right">Score</Table.Th>
									<Table.Th ta="right">Time</Table.Th>
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{rows.map(({ entry, displayRank }) => {
									const isYou =
										(user !== null && entry.userId === user.id) ||
										(playerName !== null && entry.playerName === playerName);
									const showMode =
										modeFilter === 'all' || diffFilter === 'all';
									const modeCell =
										modeFilter === 'all' && diffFilter === 'all'
											? formatGameModeLine(
													entry.gameVariant,
													entry.difficulty,
												)
											: modeFilter === 'all'
												? VARIANT_LABELS[entry.gameVariant]
												: diffFilter === 'all'
													? DIFFICULTY_LABELS[entry.difficulty]
													: '—';
									const avatarUrl =
										entry.avatarUrl ?? (isYou ? selfAvatarUrl : null);
									return (
										<Table.Tr
											key={entry.id}
											className={
												isYou ? 'leaderboard-table__row--you' : undefined
											}
										>
											<Table.Td c={displayRank === null ? 'dimmed' : undefined}>
												{displayRank ?? '—'}
											</Table.Td>
											<Table.Td fw={isYou ? 700 : 500}>
												<Group
													gap="xs"
													wrap="nowrap"
													className="leaderboard-table__player"
												>
													<Avatar
														src={avatarUrl ?? undefined}
														imageProps={
															avatarUrl
																? { referrerPolicy: 'no-referrer' }
																: undefined
														}
														size={28}
														radius="xl"
														color="gray"
														className="leaderboard-table__avatar"
													>
														{entry.playerName.charAt(0).toUpperCase()}
													</Avatar>
													<span>
														{entry.userId && onOpenProfile ? (
															<Anchor
																component="button"
																type="button"
																size="sm"
																fw="inherit"
																className="leaderboard-table__player-link"
																onClick={() => {
																	onClose();
																	onOpenProfile(entry.userId!);
																}}
															>
																{entry.playerName}
															</Anchor>
														) : (
															entry.playerName
														)}
														{isYou ? (
															<Text span size="xs" c="dimmed">
																{' '}
																(you)
															</Text>
														) : null}
													</span>
												</Group>
											</Table.Td>
											<Table.Td>
												{showMode ? (
													<Text size="sm">{modeCell}</Text>
												) : (
													'—'
												)}
											</Table.Td>
											<Table.Td ta="right" ff="monospace">
												{formatScorePoints(entry.finalScore)}
											</Table.Td>
											<Table.Td ta="right" ff="monospace">
												{formatElapsed(entry.elapsedMs)}
											</Table.Td>
										</Table.Tr>
									);
								})}
							</Table.Tbody>
						</Table>
						{loadingMore ? (
							<Center py="xs" className="leaderboard-table__load-more">
								<Loader size="sm" />
							</Center>
						) : null}
					</Box>
				)}
			</Stack>
		</Modal>
	);
}