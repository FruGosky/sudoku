import { useAdminAccess } from '@/admin/adminAccess';

export function useIsAdmin(): boolean {
	return useAdminAccess().isAdmin;
}