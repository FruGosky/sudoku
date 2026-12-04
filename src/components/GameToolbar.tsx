import { DifficultySelector } from '@components/DifficultySelector';
import { PlayerLives } from '@components/PlayerLives';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Divider, Group } from '@mantine/core';

export function GameToolbar() {
  const requestNewGame = useSudokuStore((s) => s.requestNewGame);

  return (
    <Group className="game-toolbar" justify="space-between" align="center" wrap="nowrap" gap="sm">
      <DifficultySelector />
      <Divider orientation="vertical" className="game-toolbar__divider" />
      <PlayerLives />
      <Divider orientation="vertical" className="game-toolbar__divider" />
      <Button variant="default" onClick={requestNewGame} size="xs">
        New game
      </Button>
    </Group>
  );
}
