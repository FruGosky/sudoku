import { isPermanentAdminEmail } from '@/admin/adminEmails';

export type AdminUserRole = 'owner' | 'admin' | 'user';

export function adminUserRole(row: {
	email: string | null;
	isDbAdmin: boolean;
	isOwner?: boolean;
}): AdminUserRole {
	if (row.isOwner || isPermanentAdminEmail(row.email)) return 'owner';
	if (row.isDbAdmin) return 'admin';
	return 'user';
}

export function adminUserRoleLabel(role: AdminUserRole): string {
	if (role === 'owner') return 'Owner';
	if (role === 'admin') return 'Admin';
	return 'User';
}

/** Owner wins over admin (env owners + server role). */
export function resolveProfileStaffRole(
	serverRole: AdminUserRole | null,
	email: string | null | undefined,
): AdminUserRole | null {
	if (isPermanentAdminEmail(email)) return 'owner';
	if (serverRole === 'owner') return 'owner';
	if (serverRole === 'admin') return 'admin';
	return null;
}