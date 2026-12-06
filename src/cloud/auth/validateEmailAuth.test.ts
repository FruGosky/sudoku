import { describe, expect, it } from 'vitest';
import {
	normalizeAuthEmail,
	validateAuthEmail,
	validateAuthPassword,
	validateAuthPasswordConfirm,
	friendlyAuthErrorMessage,
} from '@/cloud/auth/validateEmailAuth';

describe('validateEmailAuth', () => {
	it('normalizes email', () => {
		expect(normalizeAuthEmail('  Foo@Bar.COM ')).toBe('foo@bar.com');
	});

	it('validates email', () => {
		expect(validateAuthEmail('a@b.co')).toBeNull();
		expect(validateAuthEmail('')).not.toBeNull();
		expect(validateAuthEmail('not-an-email')).not.toBeNull();
	});

	it('validates password length', () => {
		expect(validateAuthPassword('123456')).toBeNull();
		expect(validateAuthPassword('12345')).not.toBeNull();
	});

	it('validates password confirm', () => {
		expect(validateAuthPasswordConfirm('abc', 'abc')).toBeNull();
		expect(validateAuthPasswordConfirm('abc', 'xyz')).not.toBeNull();
	});

	it('maps known auth errors', () => {
		expect(friendlyAuthErrorMessage('Invalid login credentials')).toBe(
			'Wrong email or password.',
		);
	});
});