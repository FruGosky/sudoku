import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
	readFileSync(path.join(rootDir, 'package.json'), 'utf-8'),
) as { version: string; privacyPolicyVersion?: string };
const appVersion = pkg.version;
const privacyPolicyVersion = pkg.privacyPolicyVersion ?? '1';

export default defineConfig({
	plugins: [react()],
	define: {
		__APP_VERSION__: JSON.stringify(appVersion),
		__PRIVACY_POLICY_VERSION__: JSON.stringify(privacyPolicyVersion),
	},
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
		},
	},
	test: {
		environment: 'jsdom',
		setupFiles: ['./src/test/setup.ts'],
		include: ['src/**/*.test.{ts,tsx}'],
		testTimeout: 60_000,
	},
});