import { syncGoogleAvatarUrlIfNeeded } from '@/cloud/avatar/syncGoogleAvatarUrl';
import { fetchMyProfile, type ProfileRow } from '@/cloud/profiles';
import { getAuthSnapshot, subscribeAuth } from '@/cloud/auth/session';
import { isSupabaseConfigured } from '@/cloud/env';
import { hasAcceptedCurrentPrivacyPolicy } from '@/legal/privacyPolicyAcceptance';
import { setPlayerName } from '@/player/playerName';

let cached: ProfileRow | null = null;
let refreshInFlight: Promise<ProfileRow | null> | null = null;
const listeners = new Set<() => void>();

function notify(): void {
	for (const listener of listeners) listener();
}

export function getAccountProfile(): ProfileRow | null {
	return cached;
}

export function accountNeedsUsername(): boolean {
	return cached !== null && !cached.username_chosen;
}

export function accountNeedsPrivacyAcceptance(): boolean {
	return cached !== null && !hasAcceptedCurrentPrivacyPolicy(cached);
}

export function subscribeAccountProfile(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function patchAccountProfile(profile: ProfileRow): void {
	cached = profile;
	if (profile.username_chosen) {
		setPlayerName(profile.display_name);
	}
	notify();
}

export function clearAccountProfile(): void {
	cached = null;
	notify();
}

export async function refreshAccountProfile(options?: {
	force?: boolean;
}): Promise<ProfileRow | null> {
	if (refreshInFlight) return refreshInFlight;

	refreshInFlight = (async () => {
		if (!isSupabaseConfigured()) {
			clearAccountProfile();
			return null;
		}
		const { user } = getAuthSnapshot();
		if (!user) {
			clearAccountProfile();
			return null;
		}
		if (!options?.force && cached?.id === user.id) {
			return cached;
		}
		let profile = await fetchMyProfile(user.id);
		if (!profile) {
			clearAccountProfile();
			return null;
		}
		profile = await syncGoogleAvatarUrlIfNeeded(user, profile);
		patchAccountProfile(profile);
		return profile;
	})();

	try {
		return await refreshInFlight;
	} finally {
		refreshInFlight = null;
	}
}

export function ensureProfileSubscription(): void {
	subscribeAuth(() => {
		const { user } = getAuthSnapshot();
		if (!user) clearAccountProfile();
	});
}

/** Test helper */
export function resetAccountProfileForTests(): void {
	cached = null;
	refreshInFlight = null;
	listeners.clear();
}