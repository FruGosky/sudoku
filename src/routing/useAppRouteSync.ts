import { useIsAdmin } from '@/admin/useIsAdmin';
import { useAuth } from '@/cloud/auth/useAuth';
import { isSupabaseConfigured } from '@/cloud/env';
import {
	isSelfProfileView,
	profileTargetForUserId,
} from '@/profile/profileViewTarget';
import { gamePersistence } from '@persistence/index';
import {
	appRoutesEqual,
	buildAppPath,
	isPrivacyPolicyPath,
	parseAppRoute,
	type AppRoute,
} from '@/routing/appRoutes';
import { routeFromStore, profileUserIdForUrl } from '@/routing/routeFromStore';
import { useSudokuStore } from '@stores/useSudokuStore';
import type { ProfileViewTarget } from '@/types/game.types';
import { useEffect, useRef } from 'react';

let routeSyncMuted = false;

function withRouteSyncMuted(run: () => void): void {
	routeSyncMuted = true;
	try {
		run();
	} finally {
		routeSyncMuted = false;
	}
}

function writeHistory(route: AppRoute, mode: 'push' | 'replace'): void {
	const path = buildAppPath(route);
	if (window.location.pathname === path) return;
	const method = mode === 'push' ? 'pushState' : 'replaceState';
	window.history[method](null, '', path);
}

function targetsMatch(
	a: ProfileViewTarget | null,
	b: ProfileViewTarget | null,
): boolean {
	if (a === null || b === null) return a === b;
	if (a.kind !== b.kind) return false;
	if (a.kind === 'self' && b.kind === 'self') return true;
	if (a.kind === 'user' && b.kind === 'user') return a.userId === b.userId;
	return false;
}

function applyRouteToStore(
	route: AppRoute,
	selfUserId: string | undefined,
	isAdmin: boolean,
): void {
	const store = useSudokuStore.getState();

	if (route.kind === 'admin') {
		if (!isAdmin) {
			writeHistory({ kind: 'home' }, 'replace');
			if (store.adminView) store.closeAdminPanel();
			return;
		}
		if (store.adminView !== 'emails') store.openAdminPanel();
		return;
	}

	if (route.kind === 'adminUsers') {
		if (!isAdmin) {
			writeHistory({ kind: 'home' }, 'replace');
			if (store.adminView) store.closeAdminPanel();
			return;
		}
		if (store.adminView !== 'users') store.openAdminUsers();
		return;
	}

	if (route.kind === 'profile') {
		const target = profileTargetForUserId(route.userId, selfUserId);
		if (targetsMatch(store.profileTarget, target)) return;
		store.openProfileFromRoute(target);
		return;
	}

	if (route.kind === 'replay') {
		store.openReplayFromRoute(route.matchId);
		return;
	}

	if (route.kind === 'daily') {
		if (store.screen === 'daily' && !store.profileTarget && !store.adminView) {
			return;
		}
		store.openDailyHub();
		return;
	}

	if (route.kind === 'leaderboard') {
		if (
			store.screen === 'leaderboard' &&
			!store.profileTarget &&
			!store.adminView
		) {
			return;
		}
		store.openLeaderboardHub();
		return;
	}

	if (route.kind === 'game') {
		const { screen, cells, isGenerating, openedModal } = store;
		if (
			screen === 'game' &&
			(cells.length > 0 || isGenerating || openedModal === 'continue')
		) {
			return;
		}
		const saved = gamePersistence.load();
		if (saved?.gameStatus === 'playing') return;

		writeHistory({ kind: 'home' }, 'replace');
		if (store.profileTarget) store.closeProfile();
		else if (store.adminView) store.closeAdminPanel();
		else if (store.screen === 'game' && store.cells.length > 0) {
			store.confirmLeaveHome();
		}
		return;
	}

	if (store.adminView) {
		store.closeAdminPanel();
		return;
	}
	if (store.profileTarget) {
		store.closeProfile();
		return;
	}
	const { screen, cells } = store;
	if (screen === 'daily') {
		store.closeDailyHub();
		return;
	}
	if (screen === 'leaderboard') {
		store.closeLeaderboardHub();
		return;
	}
	if (screen === 'game' && cells.length > 0) {
		store.confirmLeaveHome();
	}
}

function correctedRouteFromLocation(): AppRoute {
	const parsed = parseAppRoute(window.location.pathname);
	if (parsed) return parsed;
	if (isPrivacyPolicyPath(window.location.pathname)) {
		return { kind: 'home' };
	}
	writeHistory({ kind: 'home' }, 'replace');
	return { kind: 'home' };
}

export function useAppRouteSync(isBootstrapped: boolean): void {
	const { user, ready: authReady } = useAuth();
	const isAdmin = useIsAdmin();
	const selfUserId = user?.id;
	const initialApplied = useRef(false);

	useEffect(() => {
		if (!isBootstrapped) return;

		const onPopState = () => {
			withRouteSyncMuted(() => {
				const route = correctedRouteFromLocation();
				applyRouteToStore(route, selfUserId, isAdmin);
			});
		};

		window.addEventListener('popstate', onPopState);
		return () => window.removeEventListener('popstate', onPopState);
	}, [isBootstrapped, selfUserId, isAdmin]);

	useEffect(() => {
		if (!isBootstrapped || initialApplied.current) return;
		if (isPrivacyPolicyPath(window.location.pathname)) {
			initialApplied.current = true;
			return;
		}
		if (isSupabaseConfigured() && !authReady) return;
		initialApplied.current = true;

		withRouteSyncMuted(() => {
			const fromUrl = correctedRouteFromLocation();
			applyRouteToStore(fromUrl, selfUserId, isAdmin);
			const fromStore = routeFromStore(useSudokuStore.getState(), selfUserId);
			writeHistory(fromStore, 'replace');
		});
	}, [isBootstrapped, authReady, selfUserId, isAdmin]);

	useEffect(() => {
		if (!isBootstrapped || !authReady || !selfUserId) return;

		const route = parseAppRoute(window.location.pathname);
		if (route?.kind !== 'profile' || route.userId !== selfUserId) return;

		const { profileTarget } = useSudokuStore.getState();
		if (!profileTarget || !isSelfProfileView(profileTarget, selfUserId)) {
			return;
		}
		if (profileTarget.kind === 'self') return;

		useSudokuStore.setState({ profileTarget: { kind: 'self' } });
	}, [isBootstrapped, authReady, selfUserId]);

	useEffect(() => {
		if (!isBootstrapped) return;

		return useSudokuStore.subscribe((state) => {
			if (routeSyncMuted) return;
			if (isPrivacyPolicyPath(window.location.pathname)) return;

			const route = routeFromStore(state, selfUserId);
			const current = parseAppRoute(window.location.pathname);
			if (current && appRoutesEqual(route, current)) return;

			if (route.kind === 'profile') {
				const urlId = profileUserIdForUrl(
					state.profileTarget!,
					selfUserId,
				);
				if (urlId === null) return;
			}

			writeHistory(route, 'push');
		});
	}, [isBootstrapped, selfUserId, isAdmin]);
}