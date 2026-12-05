import { isAvatarResizeError } from '@/cloud/avatar/AvatarResizeError';
import {
	avatarFileIssueCopy,
	type AvatarFileIssueCopy,
} from '@/cloud/avatar/validateAvatarFile';

export function avatarErrorModalCopy(err: unknown): AvatarFileIssueCopy {
	if (isAvatarResizeError(err)) {
		if (err.code === 'too_large' || err.code === 'unsupported_type') {
			return avatarFileIssueCopy(err.code);
		}
		if (err.code === 'read_failed') {
			return {
				title: "Couldn't read image",
				message: "We couldn't open that image. Try a different file.",
			};
		}
	}
	return {
		title: "Couldn't upload photo",
		message: 'Something went wrong. Try again in a moment.',
	};
}