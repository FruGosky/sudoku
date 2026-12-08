/**
 * SPA routes served by index.html (service worker navigation + offline fallback).
 * Must match GitHub Project Pages base path when set via VITE_BASE_PATH.
 * Static paths such as `/privacy/` are intentionally excluded.
 */
function escapeRegex(segment: string): string {
	return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function spaRoutePatterns(basePath: string): RegExp[] {
	const normalized =
		basePath === '/' || basePath === './'
			? '/'
			: basePath.endsWith('/')
				? basePath
				: `${basePath}/`;

	if (normalized === '/') {
		return [
			/^\/$/,
			/^\/game\/?$/,
			/^\/(daily|leaderboard)\/?$/,
			/^\/admin(\/users)?\/?$/,
			/^\/replay\/[^/]+\/?$/,
			/^\/profile\/[^/]+\/?$/,
		];
	}

	const base = escapeRegex(normalized);
	return [
		new RegExp(`^${base}$`),
		new RegExp(`^${base}game/?$`),
		new RegExp(`^${base}(daily|leaderboard)/?$`),
		new RegExp(`^${base}admin(/users)?/?$`),
		new RegExp(`^${base}replay/[^/]+/?$`),
		new RegExp(`^${base}profile/[^/]+/?$`),
	];
}

export function pwaNavigateFallbackAllowlist(basePath: string): RegExp[] {
	return spaRoutePatterns(basePath);
}

/** Test helper — privacy must never use the SPA shell. */
export function isSpaNavigationPath(pathname: string, basePath: string): boolean {
	const patterns = spaRoutePatterns(basePath);
	return patterns.some((re) => re.test(pathname));
}