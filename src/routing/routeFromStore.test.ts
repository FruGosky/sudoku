import { describe, expect, it } from 'vitest';
import { routeFromStore, profileUserIdForUrl } from '@/routing/routeFromStore';

describe('routeFromStore', () => {
	it('maps screens to routes', () => {
		expect(
			routeFromStore(
				{
					screen: 'home',
					cells: [],
					isGenerating: false,
					profileTarget: null,
					adminView: null,
					openedModal: null,
				},
				'me',
			),
		).toEqual({ kind: 'home' });

		expect(
			routeFromStore(
				{
					screen: 'home',
					cells: [],
					isGenerating: false,
					profileTarget: null,
					adminView: 'emails',
					openedModal: null,
				},
				undefined,
			),
		).toEqual({ kind: 'admin' });

		expect(
			routeFromStore(
				{
					screen: 'home',
					cells: [],
					isGenerating: false,
					profileTarget: null,
					adminView: 'users',
					openedModal: null,
				},
				undefined,
			),
		).toEqual({ kind: 'adminUsers' });

		expect(
			routeFromStore(
				{
					screen: 'game',
					cells: [[{ given: 1, value: null, isLocked: false, isWrong: false, notes: [] }]],
					isGenerating: false,
					profileTarget: null,
					adminView: null,
					openedModal: null,
				},
				undefined,
			),
		).toEqual({ kind: 'game' });

		expect(
			routeFromStore(
				{
					screen: 'leaderboard',
					cells: [],
					isGenerating: false,
					profileTarget: null,
					adminView: null,
					openedModal: null,
				},
				undefined,
			),
		).toEqual({ kind: 'leaderboard' });

		expect(
			routeFromStore(
				{
					screen: 'home',
					cells: [],
					isGenerating: false,
					profileTarget: { kind: 'user', userId: 'u1' },
					adminView: null,
					openedModal: null,
				},
				undefined,
			),
		).toEqual({ kind: 'profile', userId: 'u1' });
	});

	it('uses signed-in id for self profile urls', () => {
		expect(
			profileUserIdForUrl({ kind: 'self' }, 'signed-in'),
		).toBe('signed-in');
		expect(profileUserIdForUrl({ kind: 'self' }, undefined)).toBeNull();
	});
});