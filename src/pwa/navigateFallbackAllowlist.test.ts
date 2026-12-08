import { describe, expect, it } from 'vitest';
import { isSpaNavigationPath } from '@/pwa/navigateFallbackAllowlist';

describe('pwaNavigateFallbackAllowlist', () => {
	it('lists explicit SPA paths at repo root base', () => {
		expect(isSpaNavigationPath('/', '/')).toBe(true);
		expect(isSpaNavigationPath('/game', '/')).toBe(true);
		expect(isSpaNavigationPath('/privacy/', '/')).toBe(false);
		expect(isSpaNavigationPath('/privacy/index.html', '/')).toBe(false);
	});

	it('does not treat every subpath under GitHub Pages base as SPA', () => {
		const base = '/sudoku/';
		expect(isSpaNavigationPath('/sudoku/', base)).toBe(true);
		expect(isSpaNavigationPath('/sudoku/game', base)).toBe(true);
		expect(isSpaNavigationPath('/sudoku/leaderboard', base)).toBe(true);
		expect(isSpaNavigationPath('/sudoku/privacy/', base)).toBe(false);
		expect(isSpaNavigationPath('/sudoku/privacy/index.html', base)).toBe(
			false,
		);
	});
});