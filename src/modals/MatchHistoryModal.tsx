import { formatGameModeLine } from '@/constants/gameLabels';
import { matchHistory, type MatchHistoryEntry } from '@matchHistory/index';
import { formatElapsed } from '@utils/formatElapsed';
import { formatScorePoints } from '@utils/formatScore';
import { Modal, Stack, Table, Text } from '@mantine/core';
import { useMemo } from 'react';

type Props = {
  opened: boolean;
  onClose: () => void;
};

function formatFinishedAt(iso: string): string {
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

export function MatchHistoryModal({ opened, onClose }: Props) {
  const rows = useMemo((): MatchHistoryEntry[] => {
    if (!opened) return [];
    return matchHistory.list();
  }, [opened]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Match history"
      centered
      size="lg"
      padding="0.5rem"
      classNames={{
        header: 'match-history-modal__header',
        title: 'match-history-modal__title',
      }}
      removeScrollProps={{ allowPinchZoom: true }}
    >
      <Stack gap="md" className="match-history-modal">
        {rows.length === 0 ? (
          <Text size="sm" c="dimmed" ta="center" py="md">
            No finished games yet. Complete a puzzle to see it here.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={320} maxHeight={360}>
            <Table striped highlightOnHover withTableBorder className="match-history-table">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>When</Table.Th>
                  <Table.Th>Game</Table.Th>
                  <Table.Th ta="right">Score</Table.Th>
                  <Table.Th ta="right">Time</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((entry) => (
                  <Table.Tr key={entry.id}>
                    <Table.Td>
                      <Text size="sm">{formatFinishedAt(entry.finishedAt)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">
                        {formatGameModeLine(entry.gameVariant, entry.difficulty)}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right" ff="monospace">
                      {entry.score !== null ? formatScorePoints(entry.score.finalScore) : '—'}
                    </Table.Td>
                    <Table.Td ta="right" ff="monospace">
                      {formatElapsed(entry.elapsedMs)}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Stack>
    </Modal>
  );
}
