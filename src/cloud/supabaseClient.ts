import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isCapacitorApp } from '@/platform/capacitorApp';
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from '@/cloud/env';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
	if (!isSupabaseConfigured()) return null;
	if (!client) {
		client = createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
			auth: {
				persistSession: true,
				autoRefreshToken: true,
				// Native Google sign-in returns via deep link (nativeOAuth), not WebView URL.
				detectSessionInUrl: !isCapacitorApp(),
			},
		});
	}
	return client;
}

/** Test helper */
export function resetSupabaseClientForTests(): void {
	client = null;
}