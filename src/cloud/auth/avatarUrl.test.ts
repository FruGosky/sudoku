import { describe, expect, it } from 'vitest';
import type { User } from '@supabase/supabase-js';
import { getUserAvatarUrl } from '@/cloud/auth/avatarUrl';

function user(partial: Partial<User>): User {
	return partial as User;
}

describe('getUserAvatarUrl', () => {
	it('reads picture from user_metadata', () => {
		const url = getUserAvatarUrl(
			user({
				user_metadata: { picture: 'https://example.com/a.png' },
			}),
		);
		expect(url).toBe('https://example.com/a.png');
	});

	it('falls back to google identity_data when metadata has no image', () => {
		const url = getUserAvatarUrl(
			user({
				user_metadata: {},
				identities: [
					{
						id: 'id',
						user_id: 'u',
						identity_id: 'i',
						provider: 'google',
						identity_data: {
							avatar_url: 'https://example.com/google.png',
						},
					},
				],
			}),
		);
		expect(url).toBe('https://example.com/google.png');
	});
});