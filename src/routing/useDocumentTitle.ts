import { useAuth } from '@/cloud/auth/useAuth';
import {
	applyDocumentTitle,
	buildDocumentTitle,
	DOCUMENT_TITLE_BRAND,
} from '@/routing/documentTitle';
import { routeFromStore } from '@/routing/routeFromStore';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useEffect } from 'react';

export function useDocumentTitle(
	isBootstrapped: boolean,
	profileDisplayName: string | null,
): void {
	const { user } = useAuth();
	const selfUserId = user?.id;

	useEffect(() => {
		if (!isBootstrapped) {
			applyDocumentTitle(DOCUMENT_TITLE_BRAND);
			return;
		}

		const sync = () => {
			const state = useSudokuStore.getState();
			const route = routeFromStore(state, selfUserId);
			const title = buildDocumentTitle(route, {
				playMode: state.playMode,
				profileDisplayName:
					route.kind === 'profile' ? profileDisplayName : null,
			});
			applyDocumentTitle(title);
		};

		sync();
		return useSudokuStore.subscribe(sync);
	}, [isBootstrapped, selfUserId, profileDisplayName]);
}