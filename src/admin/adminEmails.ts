import type { User } from '@supabase/supabase-js';

function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

/** Optional hard-coded admins (usually use VITE_ADMIN_EMAILS in `.env.local`). */
const STATIC_ADMIN_EMAILS: string[] = [];

let cachedList: string[] | null = null;

/** @internal Test helper */
export function resetAdminEmailCacheForTests(): void {
	cachedList = null;
}

export function getAdminEmails(): string[] {
	if (cachedList) return cachedList;
	const fromEnv = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
		.split(',')
		.map(normalizeEmail)
		.filter(Boolean);
	cachedList = [
		...new Set([...STATIC_ADMIN_EMAILS.map(normalizeEmail), ...fromEnv]),
	];
	return cachedList;
}

export function isAdminUser(user: User | null | undefined): boolean {
	const email = user?.email;
	if (!email) return false;
	return getAdminEmails().includes(normalizeEmail(email));
}