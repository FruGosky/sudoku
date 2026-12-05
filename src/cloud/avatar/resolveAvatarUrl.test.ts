import { describe, expect, it } from 'vitest';
import {
	resolveProfileAvatarUrl,
	resolvePublicProfileAvatarUrl,
} from '@/cloud/avatar/resolveAvatarUrl';

describe('resolveProfileAvatarUrl', () => {
	it('returns null for initials mode', () => {
		expect(
			resolveProfileAvatarUrl({
				user: null,
				profile: {
					avatar_source: 'initials',
					avatar_path: null,
					google_avatar_url: 'https://example.com/a.png',
				},
			}),
		).toBeNull();
	});

	it('uses cached google url for public view', () => {
		expect(
			resolvePublicProfileAvatarUrl({
				avatar_source: 'google',
				avatar_path: null,
				google_avatar_url: 'https://example.com/g.png',
			}),
		).toBe('https://example.com/g.png');
	});
});