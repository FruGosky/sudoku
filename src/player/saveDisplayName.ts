import { patchAccountProfile } from '@/cloud/profileStore';
import { saveAccountUsername, saveUserDisplayName } from '@/cloud/profiles';
import { cloudSync } from '@/cloud/sync/cloudSync';
import {
	normalizePlayerName,
	PLAYER_NAME_MAX_LENGTH,
	setPlayerName,
} from '@/player/playerName';

export function displayNameValidationError(): string {
	return `Enter 1–${PLAYER_NAME_MAX_LENGTH} characters (letters, numbers, spaces).`;
}

/** Returns true when `raw` normalizes to the same value as `current`. */
export function isDisplayNameUnchanged(
	raw: string,
	current: string | null,
): boolean {
	const normalized = normalizePlayerName(raw);
	if (!normalized || !current) return false;
	const currentNorm = normalizePlayerName(current);
	return currentNorm !== null && normalized === currentNorm;
}

export async function saveDisplayName(
	raw: string,
	options: { signedIn: boolean; subjectUserId?: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
	const normalized = normalizePlayerName(raw);
	if (!normalized) {
		return { ok: false, error: displayNameValidationError() };
	}

	if (options.signedIn) {
		const saved = options.subjectUserId
			? await saveUserDisplayName(options.subjectUserId, raw)
			: await saveAccountUsername(raw);
		if (!saved) {
			return { ok: false, error: 'Could not save username. Try again.' };
		}
		if (!options.subjectUserId) {
			patchAccountProfile(saved);
		}
		void cloudSync.refreshGlobalLeaderboard();
	} else if (!setPlayerName(raw)) {
		return { ok: false, error: displayNameValidationError() };
	}

	return { ok: true };
}