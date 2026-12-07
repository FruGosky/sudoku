/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
	cleanupOutdatedCaches,
	createHandlerBoundToURL,
	precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { pwaNavigateFallbackAllowlist } from '@/pwa/navigateFallbackAllowlist';

declare const self: ServiceWorkerGlobalScope & {
	__WB_MANIFEST: import('workbox-build').ManifestEntry[];
};

/** Dropped runtime caches that pinned stale HTML across deploys. */
const LEGACY_RUNTIME_CACHES = ['pages', 'offline-shell'];

const allowlist = pwaNavigateFallbackAllowlist(import.meta.env.BASE_URL);

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
clientsClaim();
void self.skipWaiting();

const indexPath = `${import.meta.env.BASE_URL}index.html`.replace(
	/\/{2,}/g,
	'/',
);
const precachedIndexHandler = createHandlerBoundToURL(indexPath);

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => LEGACY_RUNTIME_CACHES.includes(key))
						.map((key) => caches.delete(key)),
				),
			),
	);
});

registerRoute(
	new NavigationRoute(
		async ({ request, event }) => {
			try {
				const response = await fetch(request);
				if (response?.ok) return response;
			} catch {
				/* offline */
			}
			return precachedIndexHandler({
				request,
				event,
				url: new URL(request.url),
			});
		},
		{ allowlist },
	),
);