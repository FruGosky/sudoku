import { ContinueGameModal } from '@modals/ContinueGameModal';
import { GameOverModal } from '@modals/GameOverModal';
import { GameWonModal } from '@modals/GameWonModal';
import { LeaveHomeModal } from '@modals/LeaveHomeModal';
import { NewGameModal } from '@modals/NewGameModal';

export function GameModalsLoader() {
	return (
		<>
			<ContinueGameModal />
			<NewGameModal />
			<LeaveHomeModal />
			<GameWonModal />
			<GameOverModal />
		</>
	);
}