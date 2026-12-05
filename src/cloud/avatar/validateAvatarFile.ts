import {
	AVATAR_ALLOWED_MIME_TYPES,
	AVATAR_MAX_INPUT_BYTES,
	AVATAR_MAX_INPUT_LABEL,
} from '@/cloud/avatar/constants';

export type AvatarFileIssue = 'too_large' | 'unsupported_type';

export type AvatarFileIssueCopy = {
	title: string;
	message: string;
};

export function validateAvatarFile(file: File): AvatarFileIssue | null {
	if (file.size > AVATAR_MAX_INPUT_BYTES) return 'too_large';
	if (!isAllowedAvatarMime(file)) return 'unsupported_type';
	return null;
}

export function avatarFileIssueCopy(issue: AvatarFileIssue): AvatarFileIssueCopy {
	if (issue === 'too_large') {
		return {
			title: 'File too large',
			message: `The file you're uploading is too big. Maximum size is ${AVATAR_MAX_INPUT_LABEL}.`,
		};
	}
	return {
		title: 'Unsupported file type',
		message:
			"This file type isn't supported. Use a JPEG, PNG, or WebP image.",
	};
}

function isAllowedAvatarMime(file: File): boolean {
	if (AVATAR_ALLOWED_MIME_TYPES.includes(file.type as (typeof AVATAR_ALLOWED_MIME_TYPES)[number])) {
		return true;
	}
	const ext = file.name.split('.').pop()?.toLowerCase();
	if (ext === 'jpg' || ext === 'jpeg') return true;
	if (ext === 'png' || ext === 'webp') return true;
	return false;
}