import { DifficultySelector } from '@components/DifficultySelector';
import { PlayerHud } from '@components/PlayerHud';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button } from '@mantine/core';

type Props = {
	onEditPlayerName: () => void;
};

export function GameToolbar({ onEditPlayerName }: Props) {
	const requestNewGame = useSudokuStore((s) => s.requestNewGame);

	return (
		<div className="game-toolbar">
			<DifficultySelector />
			<PlayerHud onEditName={onEditPlayerName} />
			<div className="game-toolbar__actions">
				<Button variant="default" onClick={requestNewGame} size="xs">
					New game
				</Button>
			</div>
		</div>
	);
}
