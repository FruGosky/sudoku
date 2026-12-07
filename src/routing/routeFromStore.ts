import type { AppRoute } from '@/routing/appRoutes';
import type {
	AdminView,
	AppScreen,
	CellState,
	GameModal,
	ProfileViewTarget,
} from '@/types/game.types';

type RouteStoreSlice = {
	screen: AppScreen;
	cells: CellState[][];
	isGenerating: boolean;
	profileTarget: ProfileViewTarget | null;
	adminView: AdminView | null;
	openedModal: GameModal;
};

export function profileUserIdForUrl(
	target: ProfileViewTarget,
	selfUserId: string | undefined,
): string | null {
	if (target.kind === 'user') return target.userId;
	return selfUserId ?? null;
}

export function routeFromStore(
	state: RouteStoreSlice,
	selfUserId: string | undefined,
): AppRoute {
	if (state.profileTarget) {
		const userId = profileUserIdForUrl(state.profileTarget, selfUserId);
		if (userId) return { kind: 'profile', userId };
	}

	if (state.adminView === 'users') return { kind: 'adminUsers' };
	if (state.adminView === 'emails') return { kind: 'admin' };

	const onGameBoard =
		state.screen === 'game' &&
		(state.cells.length > 0 ||
			state.isGenerating ||
			state.openedModal === 'continue');

	if (onGameBoard) return { kind: 'game' };

	if (state.screen === 'daily') return { kind: 'daily' };

	if (state.screen === 'leaderboard') return { kind: 'leaderboard' };

	return { kind: 'home' };
}