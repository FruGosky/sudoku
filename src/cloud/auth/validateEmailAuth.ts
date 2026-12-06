export const AUTH_PASSWORD_MIN_LENGTH = 6;

export function normalizeAuthEmail(raw: string): string {
	return raw.trim().toLowerCase();
}

export function validateAuthEmail(email: string): string | null {
	const normalized = normalizeAuthEmail(email);
	if (!normalized) return 'Enter your email.';
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
		return 'Enter a valid email address.';
	}
	return null;
}

export function validateAuthPassword(password: string): string | null {
	if (!password) return 'Enter your password.';
	if (password.length < AUTH_PASSWORD_MIN_LENGTH) {
		return `Password must be at least ${AUTH_PASSWORD_MIN_LENGTH} characters.`;
	}
	return null;
}

export function validateAuthPasswordConfirm(
	password: string,
	confirm: string,
): string | null {
	if (password !== confirm) return 'Passwords do not match.';
	return null;
}

/** Shorter, player-facing copy for common Supabase Auth errors. */
export function friendlyAuthErrorMessage(message: string): string {
	const lower = message.toLowerCase();
	if (lower.includes('invalid login credentials')) {
		return 'Wrong email or password.';
	}
	if (lower.includes('email not confirmed')) {
		return 'Confirm your email first — check your inbox for the link.';
	}
	if (lower.includes('user already registered')) {
		return 'An account with this email already exists. Try signing in.';
	}
	if (lower.includes('signup is disabled')) {
		return 'Email sign-up is not enabled on this server.';
	}
	return message;
}