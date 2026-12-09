import { getUserAvatarUrl } from '@/cloud/auth/avatarUrl';
import {
	PROFILE_COLUMNS,
	mapProfileRow,
	type ProfileRow,
} from '@/cloud/profiles';
import { getSupabase } from '@/cloud/supabaseClient';
import type { User } from '@supabase/supabase-js';

/** Persist Google picture URL so other users (and anon) can load it from `profiles`. */
export async function syncGoogleAvatarUrlIfNeeded(
	user: User,
	profile: ProfileRow,
): Promise<ProfileRow> {
	if (profile.avatar_source !== 'google') return profile;

	const url = getUserAvatarUrl(user);
	if (!url || url === profile.google_avatar_url) return profile;

	const supabase = getSupabase();
	if (!supabase) return profile;

	const { data, error } = await supabase
		.from('profiles')
		.update({
			google_avatar_url: url,
			updated_at: new Date().toISOString(),
		})
		.eq('id', user.id)
		.select(PROFILE_COLUMNS)
		.maybeSingle();

	if (error || !data) return profile;
	return mapProfileRow(data as Record<string, unknown>);
}