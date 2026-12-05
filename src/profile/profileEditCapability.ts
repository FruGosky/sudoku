import type { ProfileViewTarget } from '@/types/game.types';

export function canEditProfileIdentity(params: {
	isSelf: boolean;
	isAdmin: boolean;
	target: ProfileViewTarget;
	configured: boolean;
	signedIn: boolean;
}): boolean {
	if (!params.configured || !params.signedIn) return false;
	if (params.isSelf) return true;
	return params.isAdmin && params.target.kind === 'user';
}

export function profileSubjectUserId(
	target: ProfileViewTarget,
	signedInUserId: string | undefined,
): string | null {
	if (target.kind === 'user') return target.userId;
	return signedInUserId ?? null;
}