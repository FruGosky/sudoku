import type { AdminUserRole } from '@/admin/adminUserRole';
import { getSupabase } from '@/cloud/supabaseClient';

function mapStaffRole(raw: unknown): AdminUserRole | null {
	if (raw === 'owner' || raw === 'admin') return raw;
	return null;
}

export async function fetchProfileStaffRole(
	userId: string,
): Promise<AdminUserRole | null> {
	const supabase = getSupabase();
	if (!supabase) return null;

	const { data, error } = await supabase.rpc('profile_staff_role', {
		p_user_id: userId,
	});

	if (error || data === null || data === undefined) return null;
	return mapStaffRole(data);
}

export async function ensureMyOwnerAdminRecord(): Promise<void> {
	const supabase = getSupabase();
	if (!supabase) return;
	await supabase.rpc('ensure_my_owner_admin_record');
}