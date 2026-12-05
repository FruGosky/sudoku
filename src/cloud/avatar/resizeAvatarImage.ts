import {
	AVATAR_OUTPUT_PX,
	AVATAR_UPLOAD_QUALITY,
} from '@/cloud/avatar/constants';
import { AvatarResizeError } from '@/cloud/avatar/AvatarResizeError';
import { validateAvatarFile } from '@/cloud/avatar/validateAvatarFile';

export async function resizeAvatarImage(file: File): Promise<Blob> {
	const issue = validateAvatarFile(file);
	if (issue) {
		throw new AvatarResizeError(issue);
	}

	const objectUrl = URL.createObjectURL(file);
	try {
		const image = await loadImage(objectUrl);
		const canvas = document.createElement('canvas');
		canvas.width = AVATAR_OUTPUT_PX;
		canvas.height = AVATAR_OUTPUT_PX;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new AvatarResizeError('processing_failed');

		const side = Math.min(image.naturalWidth, image.naturalHeight);
		const sx = (image.naturalWidth - side) / 2;
		const sy = (image.naturalHeight - side) / 2;
		ctx.drawImage(
			image,
			sx,
			sy,
			side,
			side,
			0,
			0,
			AVATAR_OUTPUT_PX,
			AVATAR_OUTPUT_PX,
		);

		const blob = await canvasToJpeg(canvas, AVATAR_UPLOAD_QUALITY);
		return blob;
	} finally {
		URL.revokeObjectURL(objectUrl);
	}
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new AvatarResizeError('read_failed'));
		img.src = src;
	});
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (!blob) {
					reject(new AvatarResizeError('processing_failed'));
					return;
				}
				resolve(blob);
			},
			'image/jpeg',
			quality,
		);
	});
}