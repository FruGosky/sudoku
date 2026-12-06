import {
	getAuthSnapshot,
	subscribeAuth,
	type AuthSnapshot,
} from '@/cloud/auth/session';
import { isSupabaseConfigured } from '@/cloud/env';
import { useSyncExternalStore } from 'react';

const disabledSnapshot: AuthSnapshot = {
	ready: true,
	session: null,
	user: null,
	passwordRecovery: false,
};

export function useAuth(): AuthSnapshot & { configured: boolean } {
	const snap = useSyncExternalStore(
		subscribeAuth,
		() => (isSupabaseConfigured() ? getAuthSnapshot() : disabledSnapshot),
		() => disabledSnapshot,
	);
	return { ...snap, configured: isSupabaseConfigured() };
}