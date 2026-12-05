import { describe, expect, it } from 'vitest';
import {
	allowDeviceLocalMatchHistory,
	profileMatchHistoryUserId,
} from '@/profile/profileMatchHistoryView';

describe('profileMatchHistoryView', () => {
	it('loads another user by id from user target', () => {
		expect(
			profileMatchHistoryUserId({ kind: 'user', userId: 'y' }, 'x'),
		).toBe('y');
	});

	it('never uses device history for user targets (leaderboard profile links)', () => {
		expect(
			allowDeviceLocalMatchHistory({ kind: 'user', userId: 'y' }),
		).toBe(false);
		expect(
			allowDeviceLocalMatchHistory({
				kind: 'user',
				userId: 'me',
			}),
		).toBe(false);
	});

	it('uses device history only for self target', () => {
		expect(allowDeviceLocalMatchHistory({ kind: 'self' })).toBe(true);
	});
});