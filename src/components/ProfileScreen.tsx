import { useIsAdmin } from '@/admin/useIsAdmin';
import { ProfileAvatarUpload } from '@components/ProfileAvatarUpload';
import { ProfileDisplayName } from '@components/ProfileDisplayName';
import { ProfileStaffRoleBadge } from '@components/ProfileStaffRoleBadge';
import { MatchHistoryTable } from '@components/MatchHistoryTable';
import { PodiumRankLabel } from '@components/PodiumRankLabel';
import { formatGameModeLine } from '@/constants/gameLabels';
import { usePlayerProfile } from '@/cloud/hooks/usePlayerProfile';
import type { ProfileViewTarget } from '@/types/game.types';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import { canEditProfileIdentity } from '@/profile/profileEditCapability';
import { allowDeviceLocalMatchHistory } from '@/profile/profileMatchHistoryView';
import { useProfileMatchHistory } from '@/cloud/hooks/useProfileMatchHistory';
import { usePlayerName } from '@/player/playerName';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useState } from 'react';
import { formatElapsed } from '@utils/formatElapsed';
import { podiumPlace } from '@leaderboard/podium';
import { formatScorePoints } from '@utils/formatScore';
import {
	Avatar,
	Group,
	Paper,
	Stack,
	Table,
	Text,
} from '@mantine/core';
type Props = {
	target: ProfileViewTarget;
};

function ProfileHeroStatValue({
	value,
	rank,
}: {
	value: string;
	rank: number | null;
}) {
	const rankPodium = podiumPlace(rank);

	return (
		<Text fw={800} ff="monospace" size="lg">
			{value}
			{rank !== null ? (
				<Text
					span
					inherit
					c={rankPodium ? undefined : 'dimmed'}
					style={{ letterSpacing: '-0.02em' }}
				>
					{' '}
					(<PodiumRankLabel rank={rank} />)
				</Text>
			) : null}
		</Text>
	);
}

export function ProfileScreen({ target }: Props) {
	const startReplayFromEntry = useSudokuStore((s) => s.startReplayFromEntry);
	const closeProfile = useSudokuStore((s) => s.closeProfile);
	const [profileRefreshKey, setProfileRefreshKey] = useState(0);
	const profile = usePlayerProfile(true, target, profileRefreshKey);
	const { user, configured } = useAuth();
	const isAdmin = useIsAdmin();
	const { profile: accountProfile } = useAccountProfile();
	const localName = usePlayerName();

	const canEditIdentity = canEditProfileIdentity({
		isSelf: profile.isSelf,
		isAdmin,
		target,
		configured,
		signedIn: user !== null,
	});

	const savedName =
		user && accountProfile?.username_chosen
			? accountProfile.display_name
			: localName;

	const nameSavedBaseline = profile.isSelf
		? savedName
		: profile.displayName;

	const matchHistoryUserId =
		target.kind === 'user'
			? target.userId
			: (profile.userId ?? user?.id ?? null);

	const {
		entries: matchRows,
		loading: matchHistoryLoading,
		showSyncedNote: matchHistorySyncedNote,
	} = useProfileMatchHistory({
		profileUserId: matchHistoryUserId,
		allowDeviceLocalHistory: allowDeviceLocalMatchHistory(target),
		refreshKey: profileRefreshKey,
	});

	const bumpProfile = () => setProfileRefreshKey((k) => k + 1);

	const staffBadgeRole =
		profile.staffRole === 'owner' || profile.staffRole === 'admin'
			? profile.staffRole
			: null;

	return (
		<div className="profile-screen">
			<Stack gap="lg">
				<Paper withBorder radius="lg" p="md" className="profile-screen__hero">
					<Group wrap="nowrap" gap="md" align="flex-start">
						{canEditIdentity ? (
							<ProfileAvatarUpload
								displayName={profile.displayName}
								subjectUserId={
									profile.isSelf ? undefined : profile.userId ?? undefined
								}
								avatarUrl={profile.avatarUrl}
								avatarSource={profile.avatarSource}
								googleAvatarUrl={profile.googleAvatarUrl}
								onUpdated={profile.isSelf ? undefined : bumpProfile}
							/>
						) : (
							<Avatar
								src={profile.avatarUrl ?? undefined}
								imageProps={
									profile.avatarUrl
										? { referrerPolicy: 'no-referrer' }
										: undefined
								}
								size={72}
								radius="xl"
								color="gray"
							>
								{profile.displayName.charAt(0).toUpperCase()}
							</Avatar>
						)}
						<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
							{canEditIdentity ? (
								<ProfileDisplayName
									displayName={profile.displayName}
									savedName={nameSavedBaseline}
									showYouLabel={profile.isSelf}
									subjectUserId={
										profile.isSelf ? undefined : profile.userId ?? undefined
									}
									onSaved={profile.isSelf ? undefined : bumpProfile}
									staffRole={profile.staffRole}
								/>
							) : (
								<Group
									gap={6}
									wrap="nowrap"
									align="center"
									className="profile-screen__name-with-badge"
								>
									{staffBadgeRole ? (
										<ProfileStaffRoleBadge role={staffBadgeRole} />
									) : null}
									<Text fw={700} size="xl" lineClamp={2}>
										{profile.displayName}
									</Text>
								</Group>
							)}
							{!profile.isGlobalRanks && profile.isSelf ? (
								<Text size="sm" c="dimmed">
									Device scores only — sign in for global ranks.
								</Text>
							) : null}
							{profile.loading ? (
								<Text size="sm" c="dimmed">
									Loading…
								</Text>
							) : (
								<Group gap="lg" mt={4} wrap="wrap">
									<div>
										<Text size="xs" tt="uppercase" fw={600} c="dimmed">
											Global best
										</Text>
										{profile.globalBest ? (
											<ProfileHeroStatValue
												value={formatScorePoints(
													profile.globalBest.finalScore,
												)}
												rank={profile.globalRank}
											/>
										) : (
											<Text fw={800} ff="monospace" size="lg">
												—
											</Text>
										)}
									</div>
									<div>
										<Text size="xs" tt="uppercase" fw={600} c="dimmed">
											Dailies played
										</Text>
										{profile.dailiesPlayed !== null ? (
											<ProfileHeroStatValue
												value={profile.dailiesPlayed.toLocaleString()}
												rank={profile.dailiesPlayedRank}
											/>
										) : (
											<Text fw={800} ff="monospace" size="lg">
												—
											</Text>
										)}
									</div>
								</Group>
							)}
						</Stack>
					</Group>
				</Paper>

				<Stack gap="xs">
					<Text size="sm" fw={600}>
						Best by mode
					</Text>
					<Table.ScrollContainer minWidth={320}>
						<Table
							withTableBorder
							className="profile-screen__table"
						>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>Mode</Table.Th>
									<Table.Th ta="right">Score</Table.Th>
									<Table.Th ta="right">Rank</Table.Th>
									<Table.Th ta="right">Time</Table.Th>
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{profile.boardRows.map((row) => (
									<Table.Tr
										key={`${row.gameVariant}-${row.difficulty}`}
									>
										<Table.Td>
											<Text size="sm">
												{formatGameModeLine(
													row.gameVariant,
													row.difficulty,
												)}
											</Text>
										</Table.Td>
										<Table.Td ta="right" ff="monospace">
											{row.entry
												? formatScorePoints(row.entry.finalScore)
												: '—'}
										</Table.Td>
										<Table.Td ta="right">
											<PodiumRankLabel rank={row.rank} />
										</Table.Td>
										<Table.Td ta="right" ff="monospace">
											{row.entry
												? formatElapsed(row.entry.elapsedMs)
												: '—'}
										</Table.Td>
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					</Table.ScrollContainer>
				</Stack>

				{matchHistoryUserId !== null ? (
					<Stack gap="xs">
						<Text size="sm" fw={600}>
							Match history
						</Text>
						{matchHistorySyncedNote ? (
							<Text size="xs" c="dimmed">
								Games synced to the cloud. Offline play on their device may
								appear after they sign in.
							</Text>
						) : null}
						{matchHistoryLoading ? (
							<Text size="sm" c="dimmed">
								Loading match history…
							</Text>
						) : (
							<MatchHistoryTable
								key={matchHistoryUserId}
								entries={matchRows}
								maxHeight={280}
								onReplay={(entry) => {
									closeProfile();
									startReplayFromEntry(entry);
								}}
							/>
						)}
					</Stack>
				) : null}
			</Stack>
		</div>
	);
}