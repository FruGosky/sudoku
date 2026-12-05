/** Max file size before client resize (bytes). */
export const AVATAR_MAX_INPUT_BYTES = 5 * 1024 * 1024;

export const AVATAR_MAX_INPUT_LABEL = '5 MB';

export const AVATAR_ALLOWED_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
] as const;

export const AVATAR_OUTPUT_PX = 256;

export const AVATAR_UPLOAD_QUALITY = 0.85;