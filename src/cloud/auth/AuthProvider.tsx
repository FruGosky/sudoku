import { subscribeAuth } from '@/cloud/auth/session';
import { cloudSync } from '@/cloud/sync/cloudSync';
import { isSupabaseConfigured } from '@/cloud/env';
import { type ReactNode, useEffect } from 'react';

type Props = {
	children: ReactNode;
};

export function AuthProvider({ children }: Props) {
	useEffect(() => {
		if (!isSupabaseConfigured()) return;
		const unsub = subscribeAuth(() => {
			void cloudSync.onAuthChange();
		});
		void cloudSync.onAuthChange();
		return unsub;
	}, []);

	return children;
}