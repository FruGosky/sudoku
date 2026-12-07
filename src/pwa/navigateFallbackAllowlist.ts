/**
 * SPA routes served by index.html (service worker navigation + offline fallback).
 * Must match GitHub Project Pages base path when set via VITE_BASE_PATH.
 */
export function pwaNavigateFallbackAllowlist(basePath: string): RegExp[] {
	const normalized =
		basePath === '/' ? '/' : basePath.endsWith('/') ? basePath : `${basePath}/`;
	if (normalized === '/') {
		return [
			/^\/$/,
			/^\/game\/?$/,
			/^\/(daily|leaderboard)\/?$/,
			/^\/admin(\/users)?\/?$/,
			/^\/profile\/[^/]+\/?$/,
		];
	}
	const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return [new RegExp(`^${escaped}`)];
}