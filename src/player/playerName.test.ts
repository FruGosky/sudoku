import {
	normalizePlayerName,
	resetPlayerNameForTests,
	setPlayerName,
	getPlayerName,
	PLAYER_NAME_MAX_LENGTH,
} from '@/player/playerName';
import { beforeEach, describe, expect, it } from 'vitest';

describe('playerName', () => {
	beforeEach(() => {
		localStorage.clear();
		resetPlayerNameForTests();
	});

	describe('normalizePlayerName', () => {
		it('trims and collapses spaces', () => {
			expect(normalizePlayerName('  alice   bob  ')).toBe('alice bob');
		});

		it('rejects empty and over max length', () => {
			expect(normalizePlayerName('   ')).toBeNull();
			expect(normalizePlayerName('a'.repeat(PLAYER_NAME_MAX_LENGTH + 1))).toBeNull();
		});

		it('rejects control characters', () => {
			expect(normalizePlayerName('ali\x01ce')).toBeNull();
		});
	});

	describe('setPlayerName', () => {
		it('persists valid name', () => {
			expect(setPlayerName('Player1')).toBe(true);
			expect(getPlayerName()).toBe('Player1');
			expect(localStorage.getItem('sudoku.playerName')).toBe('Player1');
		});

		it('rejects invalid name', () => {
			expect(setPlayerName('')).toBe(false);
			expect(getPlayerName()).toBeNull();
		});
	});
});