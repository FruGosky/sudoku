import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
	cleanup();
});

Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: vi.fn().mockImplementation((query: string) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn(),
	})),
});

vi.mock('@audio/gameSounds', () => ({
	gameSounds: {
		warmUp: vi.fn(),
		place: vi.fn(),
		wrong: vi.fn(),
		win: vi.fn(),
		lose: vi.fn(),
		digitComplete: vi.fn(),
	},
}));

vi.mock('@persistence/index', () => ({
	gamePersistence: {
		load: vi.fn(() => null),
		save: vi.fn(),
		clear: vi.fn(),
	},
}));