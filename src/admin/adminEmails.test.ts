import {
	getAdminEmails,
	isAdminUser,
	resetAdminEmailCacheForTests,
} from '@/admin/adminEmails';
import type { User } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('adminEmails', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		resetAdminEmailCacheForTests();
	});

	it('matches admin emails case-insensitively', () => {
		vi.stubEnv('VITE_ADMIN_EMAILS', 'Admin@Example.com, other@test.dev');
		resetAdminEmailCacheForTests();
		const user = { email: 'admin@example.com' } as User;
		expect(isAdminUser(user)).toBe(true);
		expect(isAdminUser({ email: 'nope@example.com' } as User)).toBe(false);
		expect(getAdminEmails()).toContain('other@test.dev');
	});
});