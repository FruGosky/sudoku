import type { AvatarFileIssue } from '@/cloud/avatar/validateAvatarFile';

export type AvatarResizeFailure =
	| AvatarFileIssue
	| 'read_failed'
	| 'processing_failed';

export class AvatarResizeError extends Error {
	readonly code: AvatarResizeFailure;

	constructor(code: AvatarResizeFailure) {
		super(code);
		this.name = 'AvatarResizeError';
		this.code = code;
	}
}

export function isAvatarResizeError(err: unknown): err is AvatarResizeError {
	return err instanceof AvatarResizeError;
}