import type { ProfileViewTarget } from '@/types/game.types';

export function profileMatchHistoryUserId(
	target: ProfileViewTarget,
	signedInUserId: string | undefined,
): string | null {
	return target.kind === 'user'
		? target.userId
		: (signedInUserId ?? null);
}

/** Local device history only on explicit `{ kind: 'self' }` (avatar → Profile), not leaderboard links. */
export function allowDeviceLocalMatchHistory(
	target: ProfileViewTarget,
): boolean {
	return target.kind === 'self';
}