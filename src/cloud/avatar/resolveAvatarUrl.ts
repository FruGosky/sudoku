import { getUserAvatarUrl } from '@/cloud/auth/avatarUrl';
import type { AvatarSource } from '@/cloud/profiles';
import { getSupabase } from '@/cloud/supabaseClient';
import type { User } from '@supabase/supabase-js';

export type AvatarProfileSlice = {
	avatar_source: AvatarSource;
	avatar_path: string | null;
	google_avatar_url?: string | null;
	updated_at?: string | null;
};

export function avatarPublicUrl(
	avatarPath: string | null | undefined,
	cacheVersion?: string | null,
): string | null {
	if (!avatarPath) return null;
	const supabase = getSupabase();
	if (!supabase) return null;
	const { data } = supabase.storage.from('avatars').getPublicUrl(avatarPath);
	const base = data.publicUrl;
	if (!cacheVersion) return base;
	return `${base}?v=${encodeURIComponent(cacheVersion)}`;
}

export function resolveProfileAvatarUrl(params: {
	user: User | null;
	profile: AvatarProfileSlice | null;
}): string | null {
	const { user, profile } = params;
	if (!profile) {
		return user ? getUserAvatarUrl(user) : null;
	}

	switch (profile.avatar_source) {
		case 'initials':
			return null;
		case 'custom':
			return avatarPublicUrl(profile.avatar_path, profile.updated_at);
		case 'google': {
			const fromAuth = user ? getUserAvatarUrl(user) : null;
			return fromAuth ?? profile.google_avatar_url ?? null;
		}
		default:
			return null;
	}
}

export function resolvePublicProfileAvatarUrl(
	profile: AvatarProfileSlice,
): string | null {
	if (profile.avatar_source === 'initials') return null;
	if (profile.avatar_source === 'custom') {
		return avatarPublicUrl(profile.avatar_path, profile.updated_at);
	}
	return profile.google_avatar_url ?? null;
}