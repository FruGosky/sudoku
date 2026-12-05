import type { User } from '@supabase/supabase-js';

function readAvatarFromRecord(record: Record<string, unknown> | undefined): string | null {
	if (!record) return null;
	const raw = record.avatar_url ?? record.picture ?? record.avatar;
	if (typeof raw !== 'string' || raw.length === 0) return null;
	return raw;
}

export function getUserAvatarUrl(user: User): string | null {
	const fromMeta = readAvatarFromRecord(
		user.user_metadata as Record<string, unknown> | undefined,
	);
	if (fromMeta) return fromMeta;

	for (const identity of user.identities ?? []) {
		if (identity.provider !== 'google') continue;
		const fromIdentity = readAvatarFromRecord(
			identity.identity_data as Record<string, unknown> | undefined,
		);
		if (fromIdentity) return fromIdentity;
	}

	return null;
}