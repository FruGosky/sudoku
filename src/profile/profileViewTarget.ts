import type { ProfileViewTarget } from '@/types/game.types';

export function isSelfProfileView(
	target: ProfileViewTarget,
	signedInUserId: string | undefined,
): boolean {
	if (target.kind === 'self') return true;
	return (
		signedInUserId !== undefined && target.userId === signedInUserId
	);
}

export function profileTargetForUserId(
	userId: string,
	signedInUserId: string | undefined,
): ProfileViewTarget {
	return isSelfProfileView({ kind: 'user', userId }, signedInUserId)
		? { kind: 'self' }
		: { kind: 'user', userId };
}