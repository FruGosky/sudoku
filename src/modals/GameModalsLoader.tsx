import { ContinueGameModal } from '@modals/ContinueGameModal';
import { GameOverModal } from '@modals/GameOverModal';
import { GameWonModal } from '@modals/GameWonModal';
import { LeaveForProfileModal } from '@modals/LeaveForProfileModal';
import { LeaveHomeModal } from '@modals/LeaveHomeModal';
import { NewGameModal } from '@modals/NewGameModal';

export function GameModalsLoader() {
	return (
		<>
			<ContinueGameModal />
			<NewGameModal />
			<LeaveHomeModal />
			<LeaveForProfileModal />
			<GameWonModal />
			<GameOverModal />
		</>
	);
}