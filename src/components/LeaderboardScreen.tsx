import { useIsAdmin } from '@/admin/useIsAdmin';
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
import { useLeaderboardFilterStanding } from '@/cloud/hooks/useLeaderboardFilterStanding';
import { useLeaderboardInfiniteScroll } from '@/cloud/hooks/useLeaderboardInfiniteScroll';
import { useLeaderboardViewportRows } from '@/cloud/hooks/useLeaderboardViewportRows';
import { PodiumRankLabel } from '@components/PodiumRankLabel';
import {
	PODIUM_RANK_LABEL,
	podiumPlace,
	type PodiumPlace,
} from '@leaderboard/podium';
import type { LeaderboardFilter } from '@leaderboard/types';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { IconDelete, IconMedalBadge } from '@icons/UiIcons';
import {
	ActionIcon,
	Anchor,
	Avatar,
	Box,
	Button,
	Center,
	Group,
	Loader,
	NativeSelect,
	Paper,
	SegmentedControl,
	Stack,
	Table,
	Text,
} from '@mantine/core';
import type { LeaderboardEntry } from '@leaderboard/types';
import { useEffect, useMemo, useState } from 'react';

type Props = {
	active: boolean;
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

function leaderboardRowClassName(
	isYou: boolean,
	podium: PodiumPlace | null,
): string | undefined {
	const parts: string[] = [];
	if (isYou) parts.push('leaderboard-table__row--you');
	if (podium) parts.push(`leaderboard-table__row--podium-${podium}`);
	return parts.length > 0 ? parts.join(' ') : undefined;
}

function showsEntryModeLine(filter: LeaderboardFilter): boolean {
	return filter.gameVariant === 'all' || filter.difficulty === 'all';
}

function LeaderboardYourStanding({
	view,
	filter,
}: {
	view: ReturnType<typeof useLeaderboardFilterStanding>;
	filter: LeaderboardFilter;
}) {
	if (view.kind === 'loading' || view.kind === 'no-identity') return null;

	if (view.kind === 'no-score') {
		return (
			<Paper
				withBorder
				radius="md"
				p="md"
				className="leaderboard-screen__standing leaderboard-standing"
			>
				<div className="leaderboard-standing__empty">
					<Text size="xs" fw={600} tt="uppercase" c="dimmed">
						Your best
					</Text>
					<Text size="sm" c="dimmed" className="leaderboard-standing__empty-copy">
						You don&apos;t have a score for{' '}
						<Text span fw={600} c="var(--mantine-color-text)">
							{view.scopeLabel}
						</Text>{' '}
						yet. Win a puzzle in that setup to appear here.
					</Text>
				</div>
			</Paper>
		);
	}

	const { entry, rank } = view.standing;
	const modeLine = showsEntryModeLine(filter)
		? formatGameModeLine(entry.gameVariant, entry.difficulty)
		: null;

	return (
		<Paper
			withBorder
			radius="md"
			p="md"
			className="leaderboard-screen__standing leaderboard-standing"
		>
			<div className="leaderboard-standing__layout">
				<div className="leaderboard-standing__head">
					<Text size="xs" fw={600} tt="uppercase" c="dimmed">
						Your best
					</Text>
					<Text
						size="xs"
						c="dimmed"
						ta="right"
						className="leaderboard-standing__scope"
					>
						{view.scopeLabel}
					</Text>
				</div>
				{modeLine ? (
					<Text size="sm" fw={600} className="leaderboard-standing__mode">
						{modeLine}
					</Text>
				) : null}
				<div className="leaderboard-standing__metrics" role="list">
					<div className="leaderboard-standing__metric" role="listitem">
						<Text
							className="leaderboard-standing__metric-value"
							ff="monospace"
							fw={700}
							component="div"
						>
							<PodiumRankLabel rank={rank} />
						</Text>
						<Text size="xs" c="dimmed" tt="uppercase" fw={600}>
							Rank
						</Text>
					</div>
					<div className="leaderboard-standing__metric" role="listitem">
						<Text className="leaderboard-standing__metric-value" fw={700}>
							{formatScorePoints(entry.finalScore)}
						</Text>
						<Text size="xs" c="dimmed" tt="uppercase" fw={600}>
							Points
						</Text>
					</div>
					<div className="leaderboard-standing__metric" role="listitem">
						<Text
							className="leaderboard-standing__metric-value"
							ff="monospace"
							fw={700}
						>
							{formatElapsed(entry.elapsedMs)}
						</Text>
						<Text size="xs" c="dimmed" tt="uppercase" fw={600}>
							Time
						</Text>
					</div>
				</div>
				{rank === null && entry.excludedFromRank ? (
					<Text size="xs" c="dimmed" className="leaderboard-standing__footnote">
						Device-only score — sign in to earn a rank on the global board.
					</Text>
				) : null}
			</div>
		</Paper>
	);
}

export function LeaderboardScreen({ active, onOpenProfile }: Props) {
	const isAdmin = useIsAdmin();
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
		removeEntry,
		isGlobal,
		isSignedIn,
	} = useLeaderboardInfiniteScroll(active, filter);
	const standingView = useLeaderboardFilterStanding(active, filter, isGlobal);

	const [confirmRemove, setConfirmRemove] = useState<LeaderboardEntry | null>(
		null,
	);
	const [removeBusy, setRemoveBusy] = useState(false);
	const [removeError, setRemoveError] = useState<string | null>(null);

	const showAdminRemove = isAdmin && (isGlobal ? user !== null : true);

	useEffect(() => {
		if (active) return;
		setConfirmRemove(null);
		setRemoveBusy(false);
		setRemoveError(null);
	}, [active]);

	const rows = useMemo(() => {
		if (!active) return [];
		let rank = 0;
		return sourceEntries.map((entry) => ({
			entry,
			displayRank: entry.excludedFromRank ? null : ++rank,
		}));
	}, [active, sourceEntries]);

	const tryLoadMoreFromScroll = (
		scrollTop: number,
		clientHeight: number,
		scrollHeight: number,
	) => {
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

	if (!active) return null;

	return (
		<div className="leaderboard-screen">
			<Stack gap="md" className="leaderboard-screen__content">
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
				{confirmRemove ? (
					<Paper withBorder radius="md" p="sm">
						<Stack gap="xs">
							<Text size="sm">
								Remove{' '}
								<Text span fw={600}>
									{confirmRemove.playerName}
								</Text>
								&apos;s{' '}
								{formatGameModeLine(
									confirmRemove.gameVariant,
									confirmRemove.difficulty,
								)}{' '}
								score ({formatScorePoints(confirmRemove.finalScore)},{' '}
								{formatElapsed(confirmRemove.elapsedMs)})?
							</Text>
							{removeError ? (
								<Text size="sm" c="red">
									{removeError}
								</Text>
							) : null}
							<Group gap="xs">
								<Button
									size="xs"
									color="red"
									loading={removeBusy}
									onClick={() => {
										setRemoveBusy(true);
										setRemoveError(null);
										void removeEntry(confirmRemove).then((ok) => {
											setRemoveBusy(false);
											if (ok) {
												setConfirmRemove(null);
												return;
											}
											setRemoveError(
												'Could not remove — check you are signed in as admin and the Supabase migration is applied.',
											);
										});
									}}
								>
									Remove
								</Button>
								<Button
									size="xs"
									variant="default"
									disabled={removeBusy}
									onClick={() => {
										setConfirmRemove(null);
										setRemoveError(null);
									}}
								>
									Cancel
								</Button>
							</Group>
						</Stack>
					</Paper>
				) : null}
				<Stack gap="sm" className="leaderboard-screen__filters">
					<SegmentedControl
						fullWidth
						size="sm"
						aria-label="Game mode"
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
				</Stack>

				<LeaderboardYourStanding view={standingView} filter={filter} />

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
							minWidth: 0,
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
							withTableBorder
							className={
								showAdminRemove
									? 'leaderboard-table leaderboard-table--admin'
									: 'leaderboard-table'
							}
						>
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
									const canRemoveThisRow =
										showAdminRemove &&
										(isGlobal ? Boolean(entry.userId) : true);
									const rowPodium = podiumPlace(displayRank);
									return (
										<Table.Tr
											key={entry.id}
											className={leaderboardRowClassName(isYou, rowPodium)}
										>
											<Table.Td
												c={
													displayRank === null && !rowPodium
														? 'dimmed'
														: undefined
												}
												className="leaderboard-table__rank-col"
											>
												<PodiumRankLabel rank={displayRank} />
											</Table.Td>
											<Table.Td
												fw={isYou ? 700 : 500}
												className="leaderboard-table__player-col"
											>
												<Group
													gap="xs"
													wrap="nowrap"
													className="leaderboard-table__player"
												>
													<Box className="leaderboard-table__avatar-wrap">
														<Avatar
															src={avatarUrl ?? undefined}
															imageProps={
																avatarUrl
																	? {
																			referrerPolicy:
																				'no-referrer',
																		}
																	: undefined
															}
															size={24}
															radius="xl"
															color="gray"
															className="leaderboard-table__avatar"
														>
															{entry.playerName
																.charAt(0)
																.toUpperCase()}
														</Avatar>
														{rowPodium ? (
															<span
																className={`leaderboard-table__medal leaderboard-table__medal--${rowPodium}`}
																aria-label={
																	PODIUM_RANK_LABEL[rowPodium]
																}
															>
																<IconMedalBadge />
															</span>
														) : null}
													</Box>
													<div className="leaderboard-table__player-text">
														<span className="leaderboard-table__player-name">
															{entry.userId && onOpenProfile ? (
																<Anchor
																	component="button"
																	type="button"
																	size="sm"
																	fw="inherit"
																	className="leaderboard-table__player-link"
																	onClick={() => {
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
														{showMode ? (
															<Text
																size="xs"
																c="dimmed"
																className="leaderboard-table__mode--inline"
															>
																{modeCell}
															</Text>
														) : null}
													</div>
												</Group>
											</Table.Td>
											<Table.Td
												ta="right"
												ff="monospace"
												className="leaderboard-table__stats-col"
											>
												<Text size="sm" fw={600} component="div">
													{formatScorePoints(entry.finalScore)}
												</Text>
												<Text
													size="xs"
													component="div"
													c="dimmed"
													className="leaderboard-table__time--inline"
												>
													{formatElapsed(entry.elapsedMs)}
												</Text>
											</Table.Td>
											{showAdminRemove ? (
												<Table.Td className="leaderboard-table__admin-col">
													{canRemoveThisRow ? (
														<ActionIcon
															variant="subtle"
															color="red"
															size="sm"
															aria-label={`Remove ${entry.playerName} score`}
															disabled={
																removeBusy ||
																confirmRemove?.id === entry.id
															}
															onClick={() => {
																setRemoveError(null);
																setConfirmRemove(entry);
															}}
														>
															<IconDelete />
														</ActionIcon>
													) : null}
												</Table.Td>
											) : null}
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
		</div>
	);
}