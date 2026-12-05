import { AVATAR_MAX_INPUT_BYTES } from '@/cloud/avatar/constants';
import { avatarFileIssueCopy, validateAvatarFile } from '@/cloud/avatar/validateAvatarFile';
import { describe, expect, it } from 'vitest';

describe('validateAvatarFile', () => {
	it('rejects oversized files', () => {
		const file = new File([new Uint8Array(AVATAR_MAX_INPUT_BYTES + 1)], 'big.jpg', {
			type: 'image/jpeg',
		});
		expect(validateAvatarFile(file)).toBe('too_large');
		expect(avatarFileIssueCopy('too_large').message).toContain('5 MB');
	});

	it('rejects unsupported types', () => {
		const file = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
		expect(validateAvatarFile(file)).toBe('unsupported_type');
	});
});