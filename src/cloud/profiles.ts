import { getSupabase } from '@/cloud/supabaseClient';
import { normalizePlayerName } from '@/player/playerName';

export type ProfileRow = {
	id: string;
	display_name: string;
	username_chosen: boolean;
	updated_at: string;
};

export async function fetchMyProfile(): Promise<ProfileRow | null> {
	const supabase = getSupabase();
	if (!supabase) return null;
	const {
		data: { user },
	} = await supabase.auth.getUser();
	if (!user) return null;

	const { data, error } = await supabase
		.from('profiles')
		.select('id, display_name, username_chosen, updated_at')
		.eq('id', user.id)
		.maybeSingle();

	if (error || !data) return null;
	const row = data as ProfileRow;
	return {
		...row,
		username_chosen: Boolean(row.username_chosen),
	};
}

export async function updateMyDisplayName(raw: string): Promise<boolean> {
	const normalized = normalizePlayerName(raw);
	if (!normalized) return false;
	const supabase = getSupabase();
	if (!supabase) return false;
	const {
		data: { user },
	} = await supabase.auth.getUser();
	if (!user) return false;

	const { data, error } = await supabase
		.from('profiles')
		.update({
			display_name: normalized,
			username_chosen: true,
			updated_at: new Date().toISOString(),
		})
		.eq('id', user.id)
		.select('id, display_name, username_chosen, updated_at')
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