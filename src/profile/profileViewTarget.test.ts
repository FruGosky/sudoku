import { describe, expect, it } from 'vitest';
import {
	isSelfProfileView,
	profileTargetForUserId,
} from '@/profile/profileViewTarget';

describe('profileViewTarget', () => {
	it('treats matching user id as self', () => {
		expect(
			isSelfProfileView({ kind: 'user', userId: 'u1' }, 'u1'),
		).toBe(true);
		expect(
			isSelfProfileView({ kind: 'user', userId: 'u1' }, 'u2'),
		).toBe(false);
		expect(isSelfProfileView({ kind: 'self' }, undefined)).toBe(true);
	});

	it('builds self target when ids match', () => {
		expect(profileTargetForUserId('me', 'me')).toEqual({ kind: 'self' });
		expect(profileTargetForUserId('other', 'me')).toEqual({
			kind: 'user',
			userId: 'other',
		});
	});
});