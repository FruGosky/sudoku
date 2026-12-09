import { normalizeAvatarSource } from '@/cloud/avatar/profileAvatarSource';
import { getAuthSnapshot } from '@/cloud/auth/session';
import { getSupabase } from '@/cloud/supabaseClient';
import { PRIVACY_POLICY_VERSION } from '@/constants/privacyPolicyVersion';
import { normalizePlayerName } from '@/player/playerName';

export type AvatarSource = 'google' | 'custom' | 'initials';

export type ProfileRow = {
	id: string;
	display_name: string;
	username_chosen: boolean;
	updated_at: string;
	avatar_path: string | null;
	avatar_source: AvatarSource;
	google_avatar_url: string | null;
	dailies_played: number;
	last_counted_daily_at: string | null;
	privacy_policy_accepted_version: string | null;
	privacy_policy_accepted_at: string | null;
};

export const PROFILE_COLUMNS =
	'id, display_name, username_chosen, updated_at, avatar_path, avatar_source, google_avatar_url, dailies_played, last_counted_daily_at, privacy_policy_accepted_version, privacy_policy_accepted_at';

const PUBLIC_PROFILE_COLUMNS =
	'id, display_name, updated_at, avatar_path, avatar_source, google_avatar_url, dailies_played, last_counted_daily_at';

export function mapPublicProfile(data: Record<string, unknown>): PublicProfile {
	const avatar_path =
		typeof data.avatar_path === 'string' ? data.avatar_path : null;
	return {
		id: String(data.id),
		display_name: String(data.display_name),
		updated_at: String(data.updated_at),
		avatar_path,
		avatar_source: normalizeAvatarSource(
			typeof data.avatar_source === 'string' ? data.avatar_source : null,
			avatar_path,
		),
		google_avatar_url:
			typeof data.google_avatar_url === 'string'
				? data.google_avatar_url
				: null,
		dailies_played:
			typeof data.dailies_played === 'number' && data.dailies_played >= 0
				? data.dailies_played
				: 0,
		last_counted_daily_at:
			typeof data.last_counted_daily_at === 'string'
				? data.last_counted_daily_at
				: null,
	};
}

export type PublicProfile = Pick<
	ProfileRow,
	| 'id'
	| 'display_name'
	| 'avatar_path'
	| 'avatar_source'
	| 'google_avatar_url'
	| 'updated_at'
	| 'last_counted_daily_at'
> & {
	dailies_played: number;
};

export function mapProfileRow(data: Record<string, unknown>): ProfileRow {
	const avatar_path =
		typeof data.avatar_path === 'string' ? data.avatar_path : null;
	return {
		id: String(data.id),
		display_name: String(data.display_name),
		username_chosen: Boolean(data.username_chosen),
		updated_at: String(data.updated_at),
		avatar_path,
		avatar_source: normalizeAvatarSource(
			typeof data.avatar_source === 'string' ? data.avatar_source : null,
			avatar_path,
		),
		google_avatar_url:
			typeof data.google_avatar_url === 'string'
				? data.google_avatar_url
				: null,
		dailies_played:
			typeof data.dailies_played === 'number' && data.dailies_played >= 0
				? data.dailies_played
				: 0,
		last_counted_daily_at:
			typeof data.last_counted_daily_at === 'string'
				? data.last_counted_daily_at
				: null,
		privacy_policy_accepted_version:
			typeof data.privacy_policy_accepted_version === 'string'
				? data.privacy_policy_accepted_version
				: null,
		privacy_policy_accepted_at:
			typeof data.privacy_policy_accepted_at === 'string'
				? data.privacy_policy_accepted_at
				: null,
	};
}

/** Records acceptance of the privacy policy for the current app version. */
export async function acceptCurrentPrivacyPolicy(): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return null;
	const acceptedAt = new Date().toISOString();

	const { data, error } = await supabase
		.from('profiles')
		.update({
			privacy_policy_accepted_version: PRIVACY_POLICY_VERSION,
			privacy_policy_accepted_at: acceptedAt,
		})
		.eq('id', userId)
		.select(PROFILE_COLUMNS)
		.maybeSingle();

	if (error || !data) return null;
	return mapProfileRow(data as Record<string, unknown>);
}

export async function fetchPublicProfile(
	userId: string,
): Promise<PublicProfile | null> {
	const supabase = getSupabase();
	if (!supabase) return null;

	const { data, error } = await supabase
		.from('profiles')
		.select(PUBLIC_PROFILE_COLUMNS)
		.eq('id', userId)
		.maybeSingle();

	if (error || !data) return null;
	return mapPublicProfile(data as Record<string, unknown>);
}

export async function fetchMyProfile(userId?: string): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const id = userId ?? getAuthSnapshot().user?.id;
	if (!id) return null;

	const { data, error } = await supabase
		.from('profiles')
		.select(PROFILE_COLUMNS)
		.eq('id', id)
		.maybeSingle();

	if (error || !data) return null;
	return mapProfileRow(data as Record<string, unknown>);
}

export async function updateMyDisplayName(raw: string): Promise<boolean> {
	const normalized = normalizePlayerName(raw);
	if (!normalized) return false;
	const supabase = getSupabase();
	if (!supabase) return false;
	const userId = getAuthSnapshot().user?.id;
	if (!userId) return false;

	const { data, error } = await supabase
		.from('profiles')
		.update({
			display_name: normalized,
			username_chosen: true,
			updated_at: new Date().toISOString(),
		})
		.eq('id', userId)
		.select(PROFILE_COLUMNS)
		.maybeSingle();

	if (error || !data) return false;
	return true;
}

export type SavedProfile = ProfileRow;

export async function saveAccountUsername(
	raw: string,
): Promise<ProfileRow | null> {
	const ok = await updateMyDisplayName(raw);
	if (!ok) return null;
	return fetchMyProfile();
}

export async function saveUserDisplayName(
	userId: string,
	raw: string,
): Promise<ProfileRow | null> {
	const normalized = normalizePlayerName(raw);
	if (!normalized) return null;
	const supabase = getSupabase();
	if (!supabase) return null;

	const { data, error } = await supabase
		.from('profiles')
		.update({
			display_name: normalized,
			username_chosen: true,
			updated_at: new Date().toISOString(),
		})
		.eq('id', userId)
		.select(PROFILE_COLUMNS)
		.maybeSingle();

	if (error || !data) return null;
	return mapProfileRow(data as Record<string, unknown>);
}