import { describe, expect, it } from 'vitest';
import {
	ACCOUNT_DELETION_PUBLIC_URL,
	PRIVACY_POLICY_PUBLIC_URL,
	privacyPolicyUrl,
} from '@/constants/legalUrls';

describe('legalUrls', () => {
	it('exposes stable public GitHub Pages URL', () => {
		expect(PRIVACY_POLICY_PUBLIC_URL).toBe(
			'https://frugosky.github.io/sudoku/privacy/',
		);
		expect(ACCOUNT_DELETION_PUBLIC_URL).toBe(
			'https://frugosky.github.io/sudoku/privacy/#account-deletion',
		);
	});

	it('builds same-origin privacy path from base URL', () => {
		expect(privacyPolicyUrl()).toMatch(/\/privacy\/$/);
	});
});