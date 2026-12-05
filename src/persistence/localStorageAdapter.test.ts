import { describe, expect, it, beforeEach } from 'vitest';
import { localStorageAdapter } from '@persistence/localStorageAdapter';
import type { SavedGame, SavedGameV1 } from '@persistence/types';
import { cellsFromPuzzle } from '@engine/grid';
import { KNOWN_SOLUTION } from '@/test/fixtures';

describe('localStorageAdapter', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	it('round-trips v2 saves', () => {
		const game: SavedGame = {
			version: 2,
			difficulty: 'medium',
			gameVariant: 'classic',
			cells: cellsFromPuzzle(KNOWN_SOLUTION.map((r) => [...r])),
			solution: KNOWN_SOLUTION,
			cages: [],
			cageMap: Array.from({ length: 9 }, () => Array(9).fill(-1)),
			livesLeft: 2,
			isNoteMode: true,
			gameStatus: 'playing',
			savedAt: new Date(0).toISOString(),
			timerElapsedMs: 42_000,
		};
		localStorageAdapter.save(game);
		expect(localStorageAdapter.hasSave()).toBe(true);
		expect(localStorageAdapter.load()).toEqual(game);
	});

	it('migrates v1 saves to classic killer fields', () => {
		const v1: SavedGameV1 = {
			version: 1,
			difficulty: 'easy',
			cells: cellsFromPuzzle(KNOWN_SOLUTION.map((r) => [...r])),
			solution: KNOWN_SOLUTION,
			livesLeft: 3,
			isNoteMode: false,
			gameStatus: 'playing',
			savedAt: new Date(0).toISOString(),
		};
		localStorage.setItem('sudoku.savedGame.v1', JSON.stringify(v1));
		const loaded = localStorageAdapter.load();
		expect(loaded?.version).toBe(2);
		expect(loaded?.gameVariant).toBe('classic');
		expect(loaded?.cages).toEqual([]);
	});

	it('returns null for corrupt payloads', () => {
		localStorage.setItem('sudoku.savedGame.v2', '{not json');
		expect(localStorageAdapter.load()).toBeNull();
	});

	it('clears both storage keys', () => {
		localStorage.setItem('sudoku.savedGame.v1', '{}');
		localStorage.setItem('sudoku.savedGame.v2', '{}');
		localStorageAdapter.clear();
		expect(localStorageAdapter.hasSave()).toBe(false);
	});
});