import { DifficultySelector } from '@components/DifficultySelector';
import { PlayerLives } from '@components/PlayerLives';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button } from '@mantine/core';

export function GameToolbar() {
  const requestNewGame = useSudokuStore((s) => s.requestNewGame);

  return (
    <div className="game-toolbar">
      <DifficultySelector />
      <PlayerLives />
      <Button variant="default" onClick={requestNewGame} size="xs">
        New game
      </Button>
    </div>
  );
}
