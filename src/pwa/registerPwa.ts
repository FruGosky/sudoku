import { registerSW } from 'virtual:pwa-register';

/** Registers the service worker; returns `updateSW(true)` to apply a waiting update. */
export function registerPwaServiceWorker() {
	return registerSW({
		immediate: true,
		onRegistered(registration) {
			if (registration && import.meta.env.DEV) {
				console.info('[pwa] service worker registered');
			}
		},
		onRegisterError(error) {
			console.warn('[pwa] service worker registration failed', error);
		},
	});
}