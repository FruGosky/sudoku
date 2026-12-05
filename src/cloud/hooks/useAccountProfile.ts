import {
	accountNeedsUsername,
	getAccountProfile,
	refreshAccountProfile,
	subscribeAccountProfile,
} from '@/cloud/profileStore';
import { useAuth } from '@/cloud/auth/useAuth';
import { useEffect } from 'react';
import { useSyncExternalStore } from 'react';

export function useAccountProfile() {
	const { user, configured } = useAuth();
	const profile = useSyncExternalStore(
		subscribeAccountProfile,
		getAccountProfile,
		() => null,
	);

	useEffect(() => {
		if (!configured || !user) return;
		void refreshAccountProfile();
	}, [configured, user?.id]);

	return {
		profile,
		needsUsername: user !== null && accountNeedsUsername(),
	};
}