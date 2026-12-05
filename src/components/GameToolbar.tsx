import { useIsAdmin } from '@/admin/useIsAdmin';
import { AdminAutoNotesButton } from '@components/AdminAutoNotesButton';
import { DifficultySelector } from '@components/DifficultySelector';
import { PlayerHud } from '@components/PlayerHud';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button } from '@mantine/core';

type Props = {
	onEditPlayerName: () => void;
};

export function GameToolbar({ onEditPlayerName }: Props) {
	const isAdmin = useIsAdmin();
	const requestNewGame = useSudokuStore((s) => s.requestNewGame);
	const adminAutoFillNotes = useSudokuStore((s) => s.adminAutoFillNotes);
	const adminClearAllNotes = useSudokuStore((s) => s.adminClearAllNotes);
	const gameStatus = useSudokuStore((s) => s.gameStatus);
	const isGenerating = useSudokuStore((s) => s.isGenerating);

	const showAdminTools =
		isAdmin && gameStatus === 'playing' && !isGenerating;

	return (
		<div className="game-toolbar">
			<DifficultySelector />
			<PlayerHud onEditName={onEditPlayerName} />
			<div className="game-toolbar__actions">
				{showAdminTools ? (
					<AdminAutoNotesButton
						onFillNotes={adminAutoFillNotes}
						onClearNotes={adminClearAllNotes}
					/>
				) : null}
				<Button variant="default" onClick={requestNewGame} size="xs">
					New game
				</Button>
			</div>
		</div>
	);
}
