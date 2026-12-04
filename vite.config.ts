import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/** Set to `/your-repo-name/` for GitHub Project Pages; `/` for root site or Railway. */
const base = process.env.VITE_BASE_PATH ?? '/';

export default defineConfig({
	base,
	plugins: [
		react(),
		VitePWA({
			registerType: 'autoUpdate',
			includeAssets: ['favicon.svg'],
			manifest: {
				name: 'Sudoku',
				short_name: 'Sudoku',
				description: 'Sudoku with notes, lives, and difficulty levels',
				theme_color: '#228be6',
				background_color: '#ffffff',
				display: 'standalone',
				icons: [
					{
						src: 'favicon.svg',
						sizes: 'any',
						type: 'image/svg+xml',
						purpose: 'any maskable',
					},
				],
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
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
			'@utils': path.resolve(rootDir, './src/utils'),
		},
	},
});