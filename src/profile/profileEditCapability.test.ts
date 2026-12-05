import { describe, expect, it } from 'vitest';
import { canEditProfileIdentity } from '@/profile/profileEditCapability';

describe('canEditProfileIdentity', () => {
	const base = {
		configured: true,
		signedIn: true,
		isSelf: false,
		isAdmin: false,
		target: { kind: 'user' as const, userId: 'u2' },
	};

	it('allows self', () => {
		expect(
			canEditProfileIdentity({ ...base, isSelf: true }),
		).toBe(true);
	});

	it('allows admin on another user profile', () => {
		expect(
			canEditProfileIdentity({ ...base, isAdmin: true }),
		).toBe(true);
	});

	it('denies non-admin on others', () => {
		expect(canEditProfileIdentity(base)).toBe(false);
	});
});