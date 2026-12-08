import { getAuthRedirectUrl } from '@/cloud/auth/authRedirectUrl';
import { isCapacitorApp } from '@/platform/capacitorApp';
import { signInWithGoogleNative } from '@/cloud/auth/nativeOAuth';
import {
	friendlyAuthErrorMessage,
	normalizeAuthEmail,
} from '@/cloud/auth/validateEmailAuth';
import { getSupabase } from '@/cloud/supabaseClient';
import { isSupabaseConfigured } from '@/cloud/env';
import type { Session, User } from '@supabase/supabase-js';

export type AuthSnapshot = {
	ready: boolean;
	session: Session | null;
	user: User | null;
	passwordRecovery: boolean;
};

let snapshot: AuthSnapshot = {
	ready: !isSupabaseConfigured(),
	session: null,
	user: null,
	passwordRecovery: false,
};

const listeners = new Set<() => void>();
let authListenerRegistered = false;

function notify(): void {
	for (const listener of listeners) listener();
}

function updateSnapshot(
	partial: Pick<AuthSnapshot, 'session' | 'user'> & {
		passwordRecovery?: boolean;
	},
): void {
	snapshot = {
		ready: true,
		session: partial.session,
		user: partial.user,
		passwordRecovery:
			partial.passwordRecovery ?? snapshot.passwordRecovery,
	};
	notify();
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
		updateSnapshot({
			session: data.session,
			user: data.session?.user ?? null,
			passwordRecovery: false,
		});
	});

	supabase.auth.onAuthStateChange((event, session) => {
		const passwordRecovery =
			event === 'PASSWORD_RECOVERY'
				? true
				: event === 'SIGNED_OUT'
					? false
					: snapshot.passwordRecovery;
		updateSnapshot({
			session,
			user: session?.user ?? null,
			passwordRecovery,
		});
	});
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
	if (isCapacitorApp()) {
		return signInWithGoogleNative();
	}
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}
	const { error } = await supabase.auth.signInWithOAuth({
		provider: 'google',
		options: { redirectTo: getAuthRedirectUrl() },
	});
	return { error: error?.message ?? null };
}

export type EmailSignUpResult =
	| { ok: true; needsEmailConfirmation: boolean }
	| { ok: false; error: string };

export async function signUpWithEmail(
	email: string,
	password: string,
): Promise<EmailSignUpResult> {
	const supabase = getSupabase();
	if (!supabase) {
		return { ok: false, error: 'Cloud sign-in is not configured.' };
	}
	const { data, error } = await supabase.auth.signUp({
		email: normalizeAuthEmail(email),
		password,
		options: { emailRedirectTo: getAuthRedirectUrl() },
	});
	if (error) {
		return {
			ok: false,
			error: friendlyAuthErrorMessage(error.message),
		};
	}
	const needsEmailConfirmation = data.session === null && data.user !== null;
	return { ok: true, needsEmailConfirmation };
}

export async function signInWithEmail(
	email: string,
	password: string,
): Promise<{ error: string | null }> {
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}
	const { error } = await supabase.auth.signInWithPassword({
		email: normalizeAuthEmail(email),
		password,
	});
	return {
		error: error
			? friendlyAuthErrorMessage(error.message)
			: null,
	};
}

export async function requestPasswordResetEmail(
	email: string,
): Promise<{ error: string | null }> {
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}
	const { error } = await supabase.auth.resetPasswordForEmail(
		normalizeAuthEmail(email),
		{ redirectTo: getAuthRedirectUrl() },
	);
	return { error: error?.message ?? null };
}

export async function completePasswordRecovery(
	newPassword: string,
): Promise<{ error: string | null }> {
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}
	const { error } = await supabase.auth.updateUser({ password: newPassword });
	if (error) {
		return { error: friendlyAuthErrorMessage(error.message) };
	}
	updateSnapshot({
		session: snapshot.session,
		user: snapshot.user,
		passwordRecovery: false,
	});
	return { error: null };
}

export async function signOut(): Promise<void> {
	const supabase = getSupabase();
	if (!supabase) return;
	await supabase.auth.signOut();
}

/** Test helper */
export function resetAuthSnapshotForTests(): void {
	snapshot = {
		ready: true,
		session: null,
		user: null,
		passwordRecovery: false,
	};
	authListenerRegistered = false;
	listeners.clear();
}