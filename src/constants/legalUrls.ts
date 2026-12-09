/** Public privacy policy (GitHub Pages + bundled in native app). */
export const PRIVACY_POLICY_PUBLIC_URL =
	'https://frugosky.github.io/sudoku/privacy/';

/** Account deletion instructions (Google Play Data safety). */
export const ACCOUNT_DELETION_PUBLIC_URL =
	'https://frugosky.github.io/sudoku/privacy/#account-deletion';

/** Same origin as the running app (works for local preview and Capacitor bundle). */
export function privacyPolicyUrl(): string {
	if (typeof window === 'undefined') return PRIVACY_POLICY_PUBLIC_URL;
	const base = import.meta.env.BASE_URL;
	const path = base.endsWith('/') ? `${base}privacy/` : `${base}/privacy/`;
	return new URL(path, window.location.origin).href;
}