/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';
import { pwaNavigateFallbackAllowlist } from '@/pwa/navigateFallbackAllowlist';

declare const self: ServiceWorkerGlobalScope & {
	__WB_MANIFEST: import('workbox-build').ManifestEntry[];
};

const PAGES_CACHE = 'pages';
const OFFLINE_SHELL_CACHE = 'offline-shell';
const allowlist = pwaNavigateFallbackAllowlist(import.meta.env.BASE_URL);

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
clientsClaim();
void self.skipWaiting();

const networkFirstPage = new NetworkFirst({
	cacheName: PAGES_CACHE,
	networkTimeoutSeconds: 3,
});

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(OFFLINE_SHELL_CACHE)
			.then((cache) => cache.add('index.html'))
			.catch(() => undefined),
	);
});

registerRoute(
	new NavigationRoute(
		async ({ request, event }) => {
			try {
				const response = await networkFirstPage.handle({ request, event });
				if (response?.ok) return response;
			} catch {
				/* offline or timeout */
			}
			const offline =
				(await caches.match('index.html', { cacheName: OFFLINE_SHELL_CACHE })) ??
				(await caches.open(PAGES_CACHE).then((c) => c.match(request)));
			if (offline) return offline;
			return Response.error();
		},
		{ allowlist },
	),
);