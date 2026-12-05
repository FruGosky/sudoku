import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from '@/cloud/env';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
	if (!isSupabaseConfigured()) return null;
	if (!client) {
		client = createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
			auth: {
				persistSession: true,
				autoRefreshToken: true,
				detectSessionInUrl: true,
			},
		});
	}
	return client;
}

/** Test helper */
export function resetSupabaseClientForTests(): void {
	client = null;
}