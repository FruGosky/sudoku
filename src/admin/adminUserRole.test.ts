import { adminUserRole, resolveProfileStaffRole } from '@/admin/adminUserRole';
import { resetAdminEmailCacheForTests } from '@/admin/adminEmails';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('adminUserRole', () => {
	afterEach(() => {
		resetAdminEmailCacheForTests();
		vi.unstubAllEnvs();
	});

	it('prefers owner over db admin', () => {
		vi.stubEnv('VITE_ADMIN_EMAILS', 'boss@example.com');
		resetAdminEmailCacheForTests();
		expect(
			adminUserRole({ email: 'boss@example.com', isDbAdmin: true }),
		).toBe('owner');
	});

	it('marks db-only admins', () => {
		expect(
			adminUserRole({ email: 'mod@example.com', isDbAdmin: true }),
		).toBe('admin');
	});

	it('uses db owner flag', () => {
		expect(
			adminUserRole({
				email: 'boss@example.com',
				isDbAdmin: true,
				isOwner: true,
			}),
		).toBe('owner');
	});

	it('marks normal users', () => {
		expect(
			adminUserRole({ email: 'p@example.com', isDbAdmin: false }),
		).toBe('user');
	});

	it('prefers owner on profile when env owner but server says admin', () => {
		vi.stubEnv('VITE_ADMIN_EMAILS', 'boss@example.com');
		resetAdminEmailCacheForTests();
		expect(resolveProfileStaffRole('admin', 'boss@example.com')).toBe(
			'owner',
		);
	});
});