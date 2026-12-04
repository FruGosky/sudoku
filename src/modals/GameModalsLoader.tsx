import { ContinueGameModal } from '@modals/ContinueGameModal';
import { GameOverModal } from '@modals/GameOverModal';
import { GameWonModal } from '@modals/GameWonModal';
import { NewGameModal } from '@modals/NewGameModal';

export function GameModalsLoader() {
	return (
		<>
			<ContinueGameModal />
			<NewGameModal />
			<GameWonModal />
			<GameOverModal />
		</>
	);
}