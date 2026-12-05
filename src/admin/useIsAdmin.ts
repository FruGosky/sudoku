import { isAdminUser } from '@/admin/adminEmails';
import { useAuth } from '@/cloud/auth/useAuth';

export function useIsAdmin(): boolean {
	const { user } = useAuth();
	return isAdminUser(user);
}