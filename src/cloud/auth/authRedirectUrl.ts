import { isCapacitorApp } from '@/platform/capacitorApp';

/** Keep in sync with `appId` in [capacitor.config.json](../../../capacitor.config.json). */
export const NATIVE_AUTH_REDIRECT_URL =
	'com.frugosky.sudoku://auth/callback' as const;

export function isNativeAuthCallbackUrl(url: string): boolean {
	return (
		url.startsWith(NATIVE_AUTH_REDIRECT_URL) ||
		url.startsWith('com.frugosky.sudoku://')
	);
}

/** URL Supabase redirects to after OAuth, email confirm, and password reset. */
export function getAuthRedirectUrl(): string {
	if (isCapacitorApp()) {
		return NATIVE_AUTH_REDIRECT_URL;
	}
	return `${window.location.origin}${import.meta.env.BASE_URL}`.replace(
		/\/$/,
		'/',
	);
}