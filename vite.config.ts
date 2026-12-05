import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const appVersion = (
	JSON.parse(
		readFileSync(path.join(rootDir, 'package.json'), 'utf-8'),
	) as { version: string }
).version;

/** Set to `/your-repo-name/` for GitHub Project Pages; `/` for root site or Railway. */
const base = process.env.VITE_BASE_PATH ?? '/';

function previewBaseRedirectPlugin(): Plugin {
	return {
		name: 'preview-base-redirect',
		configurePreviewServer(server) {
			const base = process.env.VITE_BASE_PATH ?? '/';
			if (base === '/' || base === './') return;
			const target = base.endsWith('/') ? base : `${base}/`;
			server.middlewares.use((req, res, next) => {
				if (req.url === '/' || req.url === '/index.html') {
					res.writeHead(302, { Location: target });
					res.end();
					return;
				}
				next();
			});
		},
	};
}

function pwaNavigateFallbackAllowlist(basePath: string): RegExp[] {
	const normalized =
		basePath === '/' ? '/' : basePath.endsWith('/') ? basePath : `${basePath}/`;
	if (normalized === '/') {
		return [
			/^\/$/,
			/^\/game\/?$/,
			/^\/admin\/?$/,
			/^\/profile\/[^/]+\/?$/,
		];
	}
	const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return [new RegExp(`^${escaped}`)];
}

/** GitHub Pages serves `404.html` for unknown paths so SPA routes load. */
function spaFallback404Plugin(): Plugin {
	return {
		name: 'spa-fallback-404',
		closeBundle() {
			const outDir = path.join(rootDir, 'dist');
			const indexHtml = path.join(outDir, 'index.html');
			const notFoundHtml = path.join(outDir, '404.html');
			if (existsSync(indexHtml)) {
				copyFileSync(indexHtml, notFoundHtml);
			}
		},
	};
}

export default defineConfig({
	base,
	define: {
		__APP_VERSION__: JSON.stringify(appVersion),
	},
	plugins: [
		react(),
		previewBaseRedirectPlugin(),
		spaFallback404Plugin(),
		VitePWA({
			registerType: 'autoUpdate',
			injectRegister: null,
			includeAssets: [
				'favicon.svg',
				'pwa-icon.svg',
				'pwa-180.png',
				'pwa-192.png',
				'pwa-512.png',
			],
			manifest: {
				id: base,
				name: 'Sudoku',
				short_name: 'Sudoku',
				description:
					'Classic and Killer Sudoku with notes, lives, timer, and difficulty levels.',
				theme_color: '#228be6',
				background_color: '#ffffff',
				display: 'standalone',
				display_override: ['standalone', 'browser'],
				orientation: 'portrait',
				categories: ['games', 'puzzle'],
				scope: base,
				start_url: base,
				icons: [
					{
						src: 'pwa-192.png',
						sizes: '192x192',
						type: 'image/png',
						purpose: 'any',
					},
					{
						src: 'pwa-512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any',
					},
					{
						src: 'pwa-512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'maskable',
					},
				],
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,ico,svg,png,woff2,webmanifest}'],
				navigateFallback: 'index.html',
				navigateFallbackAllowlist: pwaNavigateFallbackAllowlist(base),
			},
			devOptions: {
				enabled: false,
			},
		}),
	],
	resolve: {
		alias: {
			'@': path.resolve(rootDir, './src'),
			'@components': path.resolve(rootDir, './src/components'),
			'@engine': path.resolve(rootDir, './src/engine'),
			'@persistence': path.resolve(rootDir, './src/persistence'),
			'@providers': path.resolve(rootDir, './src/providers'),
			'@stores': path.resolve(rootDir, './src/stores'),
			'@hooks': path.resolve(rootDir, './src/hooks'),
			'@icons': path.resolve(rootDir, './src/icons'),
			'@audio': path.resolve(rootDir, './src/audio'),
			'@modals': path.resolve(rootDir, './src/modals'),
			'@scoring': path.resolve(rootDir, './src/scoring'),
			'@leaderboard': path.resolve(rootDir, './src/leaderboard'),
			'@matchHistory': path.resolve(rootDir, './src/matchHistory'),
			'@utils': path.resolve(rootDir, './src/utils'),
			'@cloud': path.resolve(rootDir, './src/cloud'),
		},
	},
});