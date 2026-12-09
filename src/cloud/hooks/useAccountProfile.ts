import {
	accountNeedsPrivacyAcceptance,
	accountNeedsUsername,
	getAccountProfile,
	subscribeAccountProfile,
} from '@/cloud/profileStore';
import { useAuth } from '@/cloud/auth/useAuth';
import { useSyncExternalStore } from 'react';

/** Reads account profile from the store populated on sign-in (see `cloudSync`). */
export function useAccountProfile() {
	const { user } = useAuth();
	const profile = useSyncExternalStore(
		subscribeAccountProfile,
		getAccountProfile,
		() => null,
	);

	return {
		profile,
		needsUsername: user !== null && accountNeedsUsername(),
		needsPrivacyAcceptance: user !== null && accountNeedsPrivacyAcceptance(),
	};
}