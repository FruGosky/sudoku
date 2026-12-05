export function isSupabaseConfigured(): boolean {
	const url = import.meta.env.VITE_SUPABASE_URL;
	const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
	return (
		typeof url === 'string' &&
		url.length > 0 &&
		typeof key === 'string' &&
		key.length > 0
	);
}

export function getSupabaseUrl(): string {
	const url = import.meta.env.VITE_SUPABASE_URL;
	if (typeof url !== 'string' || url.length === 0) {
		throw new Error('VITE_SUPABASE_URL is not configured');
	}
	return url;
}

export function getSupabaseAnonKey(): string {
	const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
	if (typeof key !== 'string' || key.length === 0) {
		throw new Error('VITE_SUPABASE_ANON_KEY is not configured');
	}
	return key;
}