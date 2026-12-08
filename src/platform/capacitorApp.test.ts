import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/core', () => ({
	Capacitor: { isNativePlatform: vi.fn(() => false) },
}));

import { Capacitor } from '@capacitor/core';
import { isCapacitorApp } from '@/platform/capacitorApp';

function mockLocation(parts: {
	protocol: string;
	hostname: string;
	port: string;
}) {
	Object.defineProperty(window, 'location', {
		value: parts,
		writable: true,
		configurable: true,
	});
}

describe('isCapacitorApp', () => {
	afterEach(() => {
		vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
	});

	it('is false for Vite dev on localhost:5173', () => {
		mockLocation({
			protocol: 'http:',
			hostname: 'localhost',
			port: '5173',
		});
		expect(isCapacitorApp()).toBe(false);
	});

	it('is true for Capacitor WebView at https://localhost', () => {
		mockLocation({
			protocol: 'https:',
			hostname: 'localhost',
			port: '',
		});
		expect(isCapacitorApp()).toBe(true);
	});

	it('is true when Capacitor reports a native platform', () => {
		vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
		mockLocation({
			protocol: 'http:',
			hostname: 'localhost',
			port: '5173',
		});
		expect(isCapacitorApp()).toBe(true);
	});
});