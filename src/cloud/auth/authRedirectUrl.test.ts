import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/platform/capacitorApp', () => ({
	isCapacitorApp: vi.fn(() => false),
}));

import { isCapacitorApp } from '@/platform/capacitorApp';
import {
	getAuthRedirectUrl,
	isNativeAuthCallbackUrl,
	NATIVE_AUTH_REDIRECT_URL,
} from '@/cloud/auth/authRedirectUrl';

describe('getAuthRedirectUrl', () => {
	afterEach(() => {
		vi.mocked(isCapacitorApp).mockReturnValue(false);
	});

	it('uses web origin and base on browser', () => {
		expect(getAuthRedirectUrl()).toBe('http://localhost:3000/');
	});

	it('uses custom scheme in the Capacitor shell', () => {
		vi.mocked(isCapacitorApp).mockReturnValue(true);
		expect(getAuthRedirectUrl()).toBe(NATIVE_AUTH_REDIRECT_URL);
	});
});

describe('isNativeAuthCallbackUrl', () => {
	it('matches the configured callback', () => {
		expect(
			isNativeAuthCallbackUrl(
				'com.frugosky.sudoku://auth/callback?code=abc',
			),
		).toBe(true);
		expect(isNativeAuthCallbackUrl('https://example.com/')).toBe(false);
	});
});