import { getSupabase } from '@/cloud/supabaseClient';
import { isSupabaseConfigured } from '@/cloud/env';
import type { Session, User } from '@supabase/supabase-js';

export type AuthSnapshot = {
	ready: boolean;
	session: Session | null;
	user: User | null;
};

let snapshot: AuthSnapshot = {
	ready: !isSupabaseConfigured(),
	session: null,
	user: null,
};

const listeners = new Set<() => void>();
let authListenerRegistered = false;

function notify(): void {
	for (const listener of listeners) listener();
}

export function getAuthSnapshot(): AuthSnapshot {
	return snapshot;
}

export function subscribeAuth(listener: () => void): () => void {
	listeners.add(listener);
	ensureAuthListener();
	return () => listeners.delete(listener);
}

function ensureAuthListener(): void {
	if (authListenerRegistered || !isSupabaseConfigured()) return;
	const supabase = getSupabase();
	if (!supabase) return;
	authListenerRegistered = true;

	void supabase.auth.getSession().then(({ data }) => {
		snapshot = {
			ready: true,
			session: data.session,
			user: data.session?.user ?? null,
		};
		notify();
	});

	supabase.auth.onAuthStateChange((_event, session) => {
		snapshot = {
			ready: true,
			session,
			user: session?.user ?? null,
		};
		notify();
	});
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}
	const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`.replace(
		/\/$/,
		'/',
	);
	const { error } = await supabase.auth.signInWithOAuth({
		provider: 'google',
		options: { redirectTo },
	});
	return { error: error?.message ?? null };
}

export async function signOut(): Promise<void> {
	const supabase = getSupabase();
	if (!supabase) return;
	await supabase.auth.signOut();
}

/** Test helper */
export function resetAuthSnapshotForTests(): void {
	snapshot = { ready: true, session: null, user: null };
	authListenerRegistered = false;
	listeners.clear();
}