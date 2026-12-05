import { resizeAvatarImage } from '@/cloud/avatar/resizeAvatarImage';
import { getAuthSnapshot } from '@/cloud/auth/session';
import { getSupabase } from '@/cloud/supabaseClient';
import { mapProfileRow, type ProfileRow } from '@/cloud/profiles';

function avatarObjectPath(userId: string): string {
	return `${userId}/avatar.jpg`;
}

async function removeStoredAvatar(userId: string): Promise<void> {
	const supabase = getSupabase();
	if (!supabase) return;
	await supabase.storage.from('avatars').remove([avatarObjectPath(userId)]);
}

export async function uploadCustomAvatar(
	file: File,
	targetUserId?: string,
): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const sessionUser = getAuthSnapshot().user;
	if (!sessionUser) return null;

	const ownerId = targetUserId ?? sessionUser.id;
	const blob = await resizeAvatarImage(file);
	const path = avatarObjectPath(ownerId);

	const { error: uploadError } = await supabase.storage
		.from('avatars')
		.upload(path, blob, {
			upsert: true,
			contentType: 'image/jpeg',
			cacheControl: '3600',
		});
	if (uploadError) return null;

	return updateAvatarFields(ownerId, {
		avatar_path: path,
		avatar_source: 'custom',
	});
}

export async function setProfileAvatarSource(
	source: 'google' | 'initials',
	googleAvatarUrl: string | null,
	targetUserId?: string,
): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const sessionUser = getAuthSnapshot().user;
	if (!sessionUser) return null;

	const ownerId = targetUserId ?? sessionUser.id;
	await removeStoredAvatar(ownerId);

	if (source === 'google') {
		return updateAvatarFields(ownerId, {
			avatar_path: null,
			avatar_source: 'google',
			google_avatar_url: googleAvatarUrl,
		});
	}

	return updateAvatarFields(ownerId, {
		avatar_path: null,
		avatar_source: 'initials',
		google_avatar_url: null,
	});
}

async function updateAvatarFields(
	userId: string,
	patch: {
		avatar_path: string | null;
		avatar_source: 'google' | 'custom' | 'initials';
		google_avatar_url?: string | null;
	},
): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;

	const body: Record<string, unknown> = {
		...patch,
		updated_at: new Date().toISOString(),
	};

	const { data, error } = await supabase
		.from('profiles')
		.update(body)
		.eq('id', userId)
		.select(
			'id, display_name, username_chosen, updated_at, avatar_path, avatar_source, google_avatar_url',
		)
		.maybeSingle();

	if (error || !data) return null;
	return mapProfileRow(data as Record<string, unknown>);
}