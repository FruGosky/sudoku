import { getSupabase } from '@/cloud/supabaseClient';

function normalizeAdminEmail(raw: string): string | null {
	const email = raw.trim().toLowerCase();
	if (!email) return null;
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
	return email;
}

export async function fetchAppAdminEmails(): Promise<
	{ ok: true; emails: string[] } | { ok: false; error: string }
> {
	const supabase = getSupabase();
	if (!supabase) {
		return { ok: false, error: 'Cloud is not configured.' };
	}

	const { data, error } = await supabase
		.from('app_admin_emails')
		.select('email')
		.order('email');

	if (error) {
		return {
			ok: false,
			error:
				error.code === '42501' || error.code === 'PGRST301'
					? 'Not allowed. Run the admin migrations and add your email in Supabase.'
					: 'Could not load admins.',
		};
	}

	return {
		ok: true,
		emails: (data ?? []).map((row) => String(row.email)),
	};
}

export async function addAppAdminEmail(
	raw: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
	const email = normalizeAdminEmail(raw);
	if (!email) {
		return { ok: false, error: 'Enter a valid email address.' };
	}

	const supabase = getSupabase();
	if (!supabase) {
		return { ok: false, error: 'Cloud is not configured.' };
	}

	const { error } = await supabase
		.from('app_admin_emails')
		.insert({ email, is_owner: false });

	if (error) {
		if (error.code === '23505') {
			return { ok: false, error: 'That email is already an admin.' };
		}
		return { ok: false, error: 'Could not add admin.' };
	}

	return { ok: true };
}

export async function removeAppAdminEmail(
	email: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
	const supabase = getSupabase();
	if (!supabase) {
		return { ok: false, error: 'Cloud is not configured.' };
	}

	const { error } = await supabase
		.from('app_admin_emails')
		.delete()
		.eq('email', email);

	if (error) {
		return { ok: false, error: 'Could not remove admin.' };
	}

	return { ok: true };
}

export { normalizeAdminEmail };