import { describe, expect, it } from 'vitest';
import {
	appRoutesEqual,
	buildAppPath,
	parseAppRoute,
	pathnameWithinBase,
} from '@/routing/appRoutes';

describe('appRoutes', () => {
	it('parses root base paths', () => {
		expect(parseAppRoute('/', '/')).toEqual({ kind: 'home' });
		expect(parseAppRoute('/game', '/')).toEqual({ kind: 'game' });
		expect(parseAppRoute('/daily', '/')).toEqual({ kind: 'daily' });
		expect(parseAppRoute('/leaderboard', '/')).toEqual({
			kind: 'leaderboard',
		});
		expect(parseAppRoute('/replay/abc-123', '/')).toEqual({
			kind: 'replay',
			matchId: 'abc-123',
		});
		expect(parseAppRoute('/admin', '/')).toEqual({ kind: 'admin' });
		expect(parseAppRoute('/admin/users', '/')).toEqual({
			kind: 'adminUsers',
		});
		expect(parseAppRoute('/profile/user-1', '/')).toEqual({
			kind: 'profile',
			userId: 'user-1',
		});
	});

	it('parses project base paths', () => {
		expect(parseAppRoute('/sudoku/', '/sudoku/')).toEqual({ kind: 'home' });
		expect(parseAppRoute('/sudoku/game', '/sudoku/')).toEqual({
			kind: 'game',
		});
		expect(parseAppRoute('/sudoku/profile/abc', '/sudoku/')).toEqual({
			kind: 'profile',
			userId: 'abc',
		});
	});

	it('builds paths under root and project base', () => {
		expect(buildAppPath({ kind: 'home' }, '/')).toBe('/');
		expect(buildAppPath({ kind: 'game' }, '/')).toBe('/game');
		expect(buildAppPath({ kind: 'daily' }, '/')).toBe('/daily');
		expect(buildAppPath({ kind: 'leaderboard' }, '/')).toBe('/leaderboard');
		expect(buildAppPath({ kind: 'replay', matchId: 'x' }, '/')).toBe(
			'/replay/x',
		);
		expect(buildAppPath({ kind: 'admin' }, '/')).toBe('/admin');
		expect(buildAppPath({ kind: 'adminUsers' }, '/')).toBe('/admin/users');
		expect(
			buildAppPath({ kind: 'profile', userId: 'x/y' }, '/'),
		).toBe('/profile/x%2Fy');
		expect(buildAppPath({ kind: 'game' }, '/sudoku/')).toBe('/sudoku/game');
	});

	it('rejects unknown segments', () => {
		expect(parseAppRoute('/settings', '/')).toBeNull();
	});

	it('compares routes', () => {
		expect(
			appRoutesEqual({ kind: 'profile', userId: 'a' }, {
				kind: 'profile',
				userId: 'a',
			}),
		).toBe(true);
		expect(
			appRoutesEqual({ kind: 'home' }, { kind: 'game' }),
		).toBe(false);
	});

	it('strips vite base from pathname', () => {
		expect(pathnameWithinBase('/sudoku/game', '/sudoku/')).toBe('/game');
	});
});