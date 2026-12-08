import { describe, expect, it } from 'vitest';
import {
	PRIVACY_POLICY_PUBLIC_URL,
	privacyPolicyUrl,
} from '@/constants/legalUrls';

describe('legalUrls', () => {
	it('exposes stable public GitHub Pages URL', () => {
		expect(PRIVACY_POLICY_PUBLIC_URL).toBe(
			'https://frugosky.github.io/sudoku/privacy/',
		);
	});

	it('builds same-origin privacy path from base URL', () => {
		expect(privacyPolicyUrl()).toMatch(/\/privacy\/$/);
	});
});