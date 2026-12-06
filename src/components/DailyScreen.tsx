import { useAuth } from '@/cloud/auth/useAuth';
import { useDailyHubData } from '@/cloud/hooks/useDailyHubData';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { gamePersistence } from '@persistence/index';
import { getCurrentDailyId } from '@/daily/dailyPeriod';
import { useSudokuStore } from '@stores/useSudokuStore';
import { formatDailyCountdown } from '@utils/formatDailyCountdown';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { Avatar, Button, Group, Paper, Stack, Table, Text, Title } from '@mantine/core';

type Props = {
  onOpenProfile: (userId: string) => void;
};

function canContinueTodayDaily(): boolean {
  const saved = gamePersistence.load();
  if (!saved || saved.gameStatus !== 'playing') return false;
  if (saved.playMode !== 'daily') return false;
  return saved.dailyId === getCurrentDailyId();
}

export function DailyScreen({ onOpenProfile }: Props) {
  const startDailyPuzzle = useSudokuStore((s) => s.startDailyPuzzle);
  const continueSavedGame = useSudokuStore((s) => s.continueSavedGame);
  const { user } = useAuth();
  const { profile } = useAccountProfile();
  const {
    dailyId,
    modeLine,
    msRemaining,
    todayScores,
    dailiesLeaders,
    myTodayScore,
    dailyScoredToday,
    loading,
    cloudConfigured,
  } = useDailyHubData(true);

  const continueAvailable = canContinueTodayDaily();
  const myDailies = user && profile ? profile.dailies_played : null;

  return (
    <div className="daily-screen">
      <Stack gap="lg">
        <Stack gap={4}>
          <Title order={2}>Daily puzzle</Title>
          <Text size="sm" c="dimmed">
            Same board for everyone until <strong>01:00 Poland (Warsaw)</strong>.
          </Text>
          <Text size="sm" c="dimmed">
            New puzzle in {formatDailyCountdown(msRemaining)}.
          </Text>
        </Stack>

        <Paper withBorder radius="lg" p="md" className="daily-screen__hero">
          <Stack gap="sm">
            <Text size="xs" tt="uppercase" fw={600} c="dimmed">
              Today · {dailyId}
            </Text>
            <Text fw={700} size="xl">
              {modeLine}
            </Text>
            {dailyScoredToday && myTodayScore ? (
              <Text size="sm" c="dimmed">
                Today&apos;s score:{' '}
                <Text span fw={700} c="var(--mantine-color-text)">
                  {formatScorePoints(myTodayScore.finalScore)} pts
                </Text>
                . Further runs are for fun only.
              </Text>
            ) : dailyScoredToday ? (
              <Text size="sm" c="dimmed">
                You already scored today&apos;s daily. Further runs are for fun only.
              </Text>
            ) : null}
            {myDailies !== null ? (
              <Text size="sm" c="dimmed">
                Lifetime dailies completed:{' '}
                <Text span fw={700} c="var(--mantine-color-text)">
                  {myDailies.toLocaleString()}
                </Text>
              </Text>
            ) : user ? (
              <Text size="sm" c="dimmed">
                Sign in and finish today&apos;s puzzle to grow your daily total.
              </Text>
            ) : (
              <Text size="sm" c="dimmed">
                Sign in to save today&apos;s score and track how many dailies you&apos;ve played.
              </Text>
            )}
            <Button
              size="lg"
              fullWidth
              onClick={continueAvailable ? continueSavedGame : startDailyPuzzle}
            >
              {continueAvailable
                ? dailyScoredToday
                  ? "Continue (for fun)"
                  : "Continue today's puzzle"
                : dailyScoredToday
                  ? "Play again (for fun)"
                  : "Play today's puzzle"}
            </Button>
          </Stack>
        </Paper>

        <Stack gap="xs">
          <Text size="sm" fw={600}>
            Today&apos;s leaderboard
          </Text>
          {!cloudConfigured ? (
            <Text size="sm" c="dimmed">
              Cloud is not configured — daily leaderboards require Supabase.
            </Text>
          ) : loading ? (
            <Text size="sm" c="dimmed">
              Loading scores…
            </Text>
          ) : (
            <DailyScoresTable
              rows={todayScores}
              emptyMessage="No scores yet today. Be the first!"
              onOpenProfile={onOpenProfile}
              highlightUserId={user?.id}
            />
          )}
        </Stack>

        <Stack gap="xs">
          <Text size="sm" fw={600}>
            Most dailies completed
          </Text>
          <Text size="xs" c="dimmed">
            Lifetime count — missing a day does not reset your total.
          </Text>
          {!cloudConfigured ? null : loading ? (
            <Text size="sm" c="dimmed">
              Loading…
            </Text>
          ) : (
            <DailiesPlayedTable
              rows={dailiesLeaders}
              onOpenProfile={onOpenProfile}
              highlightUserId={user?.id}
            />
          )}
        </Stack>
      </Stack>
    </div>
  );
}

function DailyScoresTable({
  rows,
  emptyMessage,
  onOpenProfile,
  highlightUserId,
}: {
  rows: import('@/cloud/dailyRemote').DailyScoreRow[];
  emptyMessage: string;
  onOpenProfile: (userId: string) => void;
  highlightUserId?: string;
}) {
  if (rows.length === 0) {
    return (
      <Text size="sm" c="dimmed" py="sm">
        {emptyMessage}
      </Text>
    );
  }

  return (
    <Table.ScrollContainer minWidth={320} maxHeight={280}>
      <Table striped withTableBorder highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>#</Table.Th>
            <Table.Th>Player</Table.Th>
            <Table.Th ta="right">Score</Table.Th>
            <Table.Th ta="right">Time</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row, index) => (
            <Table.Tr
              key={row.id}
              className={highlightUserId === row.userId ? 'daily-leaderboard-row--self' : undefined}
            >
              <Table.Td>{index + 1}</Table.Td>
              <Table.Td>
                <PlayerCell
                  name={row.playerName}
                  avatarUrl={row.avatarUrl}
                  onPress={() => onOpenProfile(row.userId)}
                />
              </Table.Td>
              <Table.Td ta="right" ff="monospace">
                {formatScorePoints(row.finalScore)}
              </Table.Td>
              <Table.Td ta="right" ff="monospace">
                {formatElapsed(row.elapsedMs)}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

function DailiesPlayedTable({
  rows,
  onOpenProfile,
  highlightUserId,
}: {
  rows: import('@/cloud/dailyRemote').DailiesPlayedRow[];
  onOpenProfile: (userId: string) => void;
  highlightUserId?: string;
}) {
  if (rows.length === 0) {
    return (
      <Text size="sm" c="dimmed" py="sm">
        No daily completions yet.
      </Text>
    );
  }

  return (
    <Table.ScrollContainer minWidth={320} maxHeight={240}>
      <Table striped withTableBorder highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>#</Table.Th>
            <Table.Th>Player</Table.Th>
            <Table.Th ta="right">Dailies</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row, index) => (
            <Table.Tr
              key={row.userId}
              className={highlightUserId === row.userId ? 'daily-leaderboard-row--self' : undefined}
            >
              <Table.Td>{index + 1}</Table.Td>
              <Table.Td>
                <PlayerCell
                  name={row.playerName}
                  avatarUrl={row.avatarUrl}
                  onPress={() => onOpenProfile(row.userId)}
                />
              </Table.Td>
              <Table.Td ta="right" fw={700}>
                {row.dailiesPlayed.toLocaleString()}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

function PlayerCell({
  name,
  avatarUrl,
  onPress,
}: {
  name: string;
  avatarUrl: string | null;
  onPress: () => void;
}) {
  return (
    <Group gap="xs" wrap="nowrap">
      <Avatar
        src={avatarUrl ?? undefined}
        size={28}
        radius="xl"
        imageProps={avatarUrl ? { referrerPolicy: 'no-referrer' } : undefined}
      >
        {name.charAt(0).toUpperCase()}
      </Avatar>
      <button type="button" className="daily-screen__player-link" onClick={onPress}>
        {name}
      </button>
    </Group>
  );
}
