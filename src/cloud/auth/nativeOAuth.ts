import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import {
	getAuthRedirectUrl,
	isNativeAuthCallbackUrl,
	NATIVE_AUTH_REDIRECT_URL,
} from '@/cloud/auth/authRedirectUrl';
import { isSupabaseConfigured } from '@/cloud/env';
import { getSupabase } from '@/cloud/supabaseClient';
import { isCapacitorApp } from '@/platform/capacitorApp';

const PKCE_FLOW_ID_PARAM = 'sb_flow_id';

let deepLinkListenerRegistered = false;
let pendingOAuthFlowId: string | null = null;

function redirectToInAuthorizeUrl(authorizeUrl: string): string | null {
	try {
		return new URL(authorizeUrl).searchParams.get('redirect_to');
	} catch {
		return null;
	}
}

export async function signInWithGoogleNative(): Promise<{
	error: string | null;
}> {
	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}

	const redirectTo = getAuthRedirectUrl();
	const { data, error } = await supabase.auth.signInWithOAuth({
		provider: 'google',
		options: {
			redirectTo,
			skipBrowserRedirect: true,
		},
	});

	if (error) {
		return { error: error.message };
	}

	pendingOAuthFlowId = data?.flowId ?? null;

	if (!data?.url) {
		return { error: 'Google sign-in did not return an authorization URL.' };
	}

	const redirectParam = redirectToInAuthorizeUrl(data.url);
	if (
		redirectParam &&
		!redirectParam.startsWith('com.frugosky.sudoku://')
	) {
		return {
			error:
				`OAuth is not targeting the app (${redirectParam}). ` +
				`Add ${NATIVE_AUTH_REDIRECT_URL} and ` +
				`com.frugosky.sudoku://** to Supabase → Authentication → Redirect URLs.`,
		};
	}

	await Browser.open({ url: data.url });
	return { error: null };
}

export async function completeNativeOAuthFromUrl(
	redirectUrl: string,
): Promise<{ error: string | null }> {
	if (!isNativeAuthCallbackUrl(redirectUrl)) {
		return { error: null };
	}

	try {
		await Browser.close();
	} catch {
		// Browser may already be closed.
	}

	const supabase = getSupabase();
	if (!supabase) {
		return { error: 'Cloud sign-in is not configured.' };
	}

	const parsed = new URL(redirectUrl);
	const oauthError = parsed.searchParams.get('error_description');
	if (oauthError) {
		return { error: oauthError };
	}

	const code = parsed.searchParams.get('code');
	if (code) {
		const flowId =
			parsed.searchParams.get(PKCE_FLOW_ID_PARAM) ??
			pendingOAuthFlowId ??
			undefined;
		const { error } = await supabase.auth.exchangeCodeForSession(
			code,
			flowId ? { flowId } : undefined,
		);
		pendingOAuthFlowId = null;
		return { error: error?.message ?? null };
	}

	const hash = parsed.hash.replace(/^#/, '');
	if (hash) {
		const params = new URLSearchParams(hash);
		const access_token = params.get('access_token');
		const refresh_token = params.get('refresh_token');
		if (access_token && refresh_token) {
			const { error } = await supabase.auth.setSession({
				access_token,
				refresh_token,
			});
			pendingOAuthFlowId = null;
			return { error: error?.message ?? null };
		}
	}

	pendingOAuthFlowId = null;
	return { error: 'Sign-in did not return an authorization code.' };
}

async function handleAppUrlOpen(event: { url: string }): Promise<void> {
	const { error } = await completeNativeOAuthFromUrl(event.url);
	if (error) {
		console.warn('[auth] native OAuth callback failed', error);
	}
}

export function registerNativeAuthDeepLink(): void {
	if (deepLinkListenerRegistered || !isSupabaseConfigured()) return;
	if (!isCapacitorApp()) return;

	deepLinkListenerRegistered = true;

	void App.addListener('appUrlOpen', (event) => {
		void handleAppUrlOpen(event);
	});

	void App.getLaunchUrl().then((launch) => {
		if (launch?.url) {
			void handleAppUrlOpen({ url: launch.url });
		}
	});
}