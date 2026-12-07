import { normalizeAvatarSource } from '@/cloud/avatar/profileAvatarSource';
import type { AvatarSource } from '@/cloud/profiles';
import { getSupabase } from '@/cloud/supabaseClient';

export type AdminUserRow = {
	id: string;
	email: string | null;
	displayName: string;
	usernameChosen: boolean;
	avatarPath: string | null;
	avatarSource: AvatarSource;
	googleAvatarUrl: string | null;
	updatedAt: string;
	joinedAt: string;
	memberNumber: number;
	isDbAdmin: boolean;
	isOwner: boolean;
};

function mapAdminUserRow(raw: Record<string, unknown>): AdminUserRow {
	const avatar_path =
		typeof raw.avatar_path === 'string' ? raw.avatar_path : null;
	return {
		id: String(raw.id),
		email: typeof raw.email === 'string' ? raw.email : null,
		displayName: String(raw.display_name),
		usernameChosen: Boolean(raw.username_chosen),
		avatarPath: avatar_path,
		avatarSource: normalizeAvatarSource(
			typeof raw.avatar_source === 'string' ? raw.avatar_source : null,
			avatar_path,
		),
		googleAvatarUrl:
			typeof raw.google_avatar_url === 'string'
				? raw.google_avatar_url
				: null,
		updatedAt: String(raw.updated_at),
		joinedAt: String(raw.joined_at),
		memberNumber: Number(raw.member_number),
		isDbAdmin: Boolean(raw.is_db_admin),
		isOwner: Boolean(raw.is_owner),
	};
}

export const ADMIN_USERS_PAGE_SIZE = 25;

export type AdminUsersStaffFilter = 'all' | 'user' | 'admin';

export type AdminUsersQuery = {
	search: string;
	staffFilter: AdminUsersStaffFilter;
};

export async function fetchAdminUsersPage(
	offset: number,
	query: AdminUsersQuery,
	limit: number = ADMIN_USERS_PAGE_SIZE,
): Promise<
	| { ok: true; users: AdminUserRow[]; hasMore: boolean }
	| { ok: false; error: string }
> {
	const supabase = getSupabase();
	if (!supabase) {
		return { ok: false, error: 'Cloud is not configured.' };
	}

	const { data, error } = await supabase.rpc('list_users_for_admin', {
		p_limit: limit,
		p_offset: Math.max(0, offset),
		p_search: query.search.trim() || null,
		p_staff_filter: query.staffFilter,
	});

	if (error) {
		return {
			ok: false,
			error:
				error.code === '42501' || error.code === 'PGRST301'
					? 'Not allowed. Sign in as admin and apply the users-list migration.'
					: 'Could not load users.',
		};
	}

	const rows = ((data ?? []) as Record<string, unknown>[]).map(
		mapAdminUserRow,
	);

	return {
		ok: true,
		users: rows,
		hasMore: rows.length >= limit,
	};
}