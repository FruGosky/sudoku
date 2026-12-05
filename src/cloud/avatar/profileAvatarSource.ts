import type { ProfileRow } from '@/cloud/profiles';

export type AvatarSource = ProfileRow['avatar_source'];

export function normalizeAvatarSource(
	raw: string | null | undefined,
	avatarPath: string | null,
): AvatarSource {
	if (raw === 'custom' || raw === 'google' || raw === 'initials') return raw;
	if (avatarPath) return 'custom';
	return 'google';
}