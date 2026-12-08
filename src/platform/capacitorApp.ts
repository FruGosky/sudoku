import { Capacitor } from '@capacitor/core';

/** Vite dev/preview and typical test runners — not the packaged Capacitor WebView. */
const WEB_DEV_PORTS = new Set(['3000', '4173', '5173', '5174']);

/**
 * True when running inside the Capacitor Android/iOS shell (not the browser site).
 * Do not treat `localhost:5173` / preview ports as native — that breaks web OAuth.
 */
export function isCapacitorApp(): boolean {
	if (Capacitor.isNativePlatform()) {
		return true;
	}
	if (typeof window === 'undefined') {
		return false;
	}
	const { protocol, hostname, port } = window.location;
	if (hostname !== 'localhost') {
		return false;
	}
	if (protocol === 'capacitor:') {
		return true;
	}
	if (WEB_DEV_PORTS.has(port)) {
		return false;
	}
	// Capacitor ships the bundle at https://localhost (default port, no :5173).
	return protocol === 'https:' || protocol === 'http:';
}