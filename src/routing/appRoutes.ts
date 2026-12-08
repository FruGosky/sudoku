export type AppRoute =
	| { kind: 'home' }
	| { kind: 'daily' }
	| { kind: 'leaderboard' }
	| { kind: 'game' }
	| { kind: 'profile'; userId: string }
	| { kind: 'replay'; matchId: string }
	| { kind: 'admin' }
	| { kind: 'adminUsers' };

const PROFILE_SEGMENT = /^\/profile\/([^/]+)\/?$/;
const REPLAY_SEGMENT = /^\/replay\/([^/]+)\/?$/;
const PRIVACY_SEGMENT = /^\/privacy\/?$/;

/** Path after the Vite base, always starting with `/`. */
export function pathnameWithinBase(
	pathname: string,
	baseUrl: string = import.meta.env.BASE_URL,
): string {
	if (baseUrl === '/' || baseUrl === './') {
		return pathname || '/';
	}
	const prefix = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
	if (!pathname.startsWith(prefix)) return pathname || '/';
	const rest = pathname.slice(prefix.length);
	return rest === '' ? '/' : rest.startsWith('/') ? rest : `/${rest}`;
}

/** Static legal page bundled under `public/privacy/` — not an in-app React route. */
export function isPrivacyPolicyPath(
	pathname: string,
	baseUrl: string = import.meta.env.BASE_URL,
): boolean {
	return PRIVACY_SEGMENT.test(pathnameWithinBase(pathname, baseUrl));
}

export function parseAppRoute(
	pathname: string,
	baseUrl: string = import.meta.env.BASE_URL,
): AppRoute | null {
	const path = pathnameWithinBase(pathname, baseUrl);
	if (path === '/' || path === '') return { kind: 'home' };
	if (path === '/game' || path === '/game/') return { kind: 'game' };
	if (path === '/daily' || path === '/daily/') return { kind: 'daily' };
	if (path === '/leaderboard' || path === '/leaderboard/')
		return { kind: 'leaderboard' };
	if (path === '/admin/users' || path === '/admin/users/')
		return { kind: 'adminUsers' };
	if (path === '/admin' || path === '/admin/') return { kind: 'admin' };
	const replayMatch = REPLAY_SEGMENT.exec(path);
	if (replayMatch) {
		const matchId = decodeURIComponent(replayMatch[1]);
		if (matchId.length > 0) return { kind: 'replay', matchId };
	}
	const profileMatch = PROFILE_SEGMENT.exec(path);
	if (profileMatch) {
		const userId = decodeURIComponent(profileMatch[1]);
		if (userId.length > 0) return { kind: 'profile', userId };
	}
	return null;
}

export function buildAppPath(
	route: AppRoute,
	baseUrl: string = import.meta.env.BASE_URL,
): string {
	const base =
		baseUrl === '/' || baseUrl === './'
			? '/'
			: baseUrl.endsWith('/')
				? baseUrl
				: `${baseUrl}/`;

	if (route.kind === 'home') return base;

	let segment: string;
	if (route.kind === 'game') segment = 'game';
	else if (route.kind === 'daily') segment = 'daily';
	else if (route.kind === 'leaderboard') segment = 'leaderboard';
	else if (route.kind === 'admin') segment = 'admin';
	else if (route.kind === 'adminUsers') segment = 'admin/users';
	else if (route.kind === 'replay')
		segment = `replay/${encodeURIComponent(route.matchId)}`;
	else segment = `profile/${encodeURIComponent(route.userId)}`;

	if (base === '/') return `/${segment}`;
	return `${base}${segment}`;
}

export function appRoutesEqual(a: AppRoute, b: AppRoute): boolean {
	if (a.kind !== b.kind) return false;
	if (a.kind === 'profile' && b.kind === 'profile') {
		return a.userId === b.userId;
	}
	if (a.kind === 'replay' && b.kind === 'replay') {
		return a.matchId === b.matchId;
	}
	return true;
}