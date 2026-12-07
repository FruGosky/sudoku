import { describe, expect, it } from 'vitest';
import { buildDocumentTitle, DOCUMENT_TITLE_BRAND } from '@/routing/documentTitle';

describe('buildDocumentTitle', () => {
	it('labels main screens', () => {
		expect(buildDocumentTitle({ kind: 'home' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Home`,
		);
		expect(buildDocumentTitle({ kind: 'daily' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Daily`,
		);
		expect(buildDocumentTitle({ kind: 'leaderboard' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Leaderboard`,
		);
		expect(buildDocumentTitle({ kind: 'game' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Game`,
		);
		expect(buildDocumentTitle({ kind: 'admin' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Admin`,
		);
		expect(buildDocumentTitle({ kind: 'adminUsers' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Users`,
		);
		expect(buildDocumentTitle({ kind: 'replay', matchId: 'x' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Replay`,
		);
	});

	it('uses play mode for in-game replay', () => {
		expect(
			buildDocumentTitle({ kind: 'game' }, { playMode: 'replay' }),
		).toBe(`${DOCUMENT_TITLE_BRAND} · Replay`);
	});

	it('includes profile display name when known', () => {
		expect(
			buildDocumentTitle(
				{ kind: 'profile', userId: 'u1' },
				{ profileDisplayName: '  XYZ  ' },
			),
		).toBe(`${DOCUMENT_TITLE_BRAND} · XYZ`);
		expect(buildDocumentTitle({ kind: 'profile', userId: 'u1' })).toBe(
			`${DOCUMENT_TITLE_BRAND} · Profile`,
		);
	});
});