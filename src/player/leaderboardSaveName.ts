import { getAuthSnapshot } from '@/cloud/auth/session';
import { getAccountProfile } from '@/cloud/profileStore';
import { getPlayerName } from '@/player/playerName';

/** Account username when chosen; otherwise local player name. */
export function getLeaderboardSaveName(): string | null {
	const profile = getAccountProfile();
	const { user } = getAuthSnapshot();
	if (user && profile?.username_chosen) {
		return profile.display_name;
	}
	return getPlayerName();
}