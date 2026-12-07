import { registerSW } from 'virtual:pwa-register';

function attachUpdateChecks(registration: ServiceWorkerRegistration) {
	const check = () => {
		void registration.update();
	};
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') check();
	});
	window.addEventListener('focus', check);
	check();
}

/** Registers the service worker; returns `updateSW(true)` to apply a waiting update. */
export function registerPwaServiceWorker() {
	const updateSW = registerSW({
		immediate: true,
		onNeedRefresh() {
			void updateSW(true);
		},
		onRegistered(registration) {
			if (registration) {
				attachUpdateChecks(registration);
			}
			if (registration && import.meta.env.DEV) {
				console.info('[pwa] service worker registered');
			}
		},
		onRegisterError(error) {
			console.warn('[pwa] service worker registration failed', error);
		},
	});
	return updateSW;
}