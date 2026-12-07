import type { AppRoute } from '@/routing/appRoutes';
import type { PlayMode } from '@/types/game.types';

export const DOCUMENT_TITLE_BRAND = 'Sudoku';

export type DocumentTitleOptions = {
	profileDisplayName?: string | null;
	playMode?: PlayMode;
};

export function buildDocumentTitle(
	route: AppRoute,
	options: DocumentTitleOptions = {},
): string {
	const { profileDisplayName, playMode } = options;
	const brand = DOCUMENT_TITLE_BRAND;

	switch (route.kind) {
		case 'home':
			return `${brand} · Home`;
		case 'daily':
			return `${brand} · Daily`;
		case 'leaderboard':
			return `${brand} · Leaderboard`;
		case 'admin':
			return `${brand} · Admin`;
		case 'adminUsers':
			return `${brand} · Users`;
		case 'replay':
			return `${brand} · Replay`;
		case 'game':
			return playMode === 'replay'
				? `${brand} · Replay`
				: `${brand} · Game`;
		case 'profile': {
			const name = profileDisplayName?.trim();
			return name ? `${brand} · ${name}` : `${brand} · Profile`;
		}
		default:
			return brand;
	}
}

export function applyDocumentTitle(title: string): void {
	if (typeof document !== 'undefined' && document.title !== title) {
		document.title = title;
	}
}