/** URL Supabase redirects to after OAuth, email confirm, and password reset. */
export function getAuthRedirectUrl(): string {
	return `${window.location.origin}${import.meta.env.BASE_URL}`.replace(
		/\/$/,
		'/',
	);
}