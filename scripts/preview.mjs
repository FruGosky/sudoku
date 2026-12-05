import { readFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'dist', 'index.html');

if (!existsSync(indexPath)) {
	console.error('preview: run npm run build (or build:gh-pages) first — dist/index.html missing');
	process.exit(1);
}

const html = readFileSync(indexPath, 'utf8');
const assetRef = html.match(/(?:src|href)="([^"]*assets\/[^"]+)"/);
let base = '/';
if (assetRef) {
	const beforeAssets = assetRef[1].slice(0, assetRef[1].indexOf('assets/'));
	base = beforeAssets || '/';
	if (base !== '/' && !base.endsWith('/')) base += '/';
}

const openPath = base === '/' ? '/' : base;
const env = { ...process.env, VITE_BASE_PATH: base };

console.log(`preview: base ${base} → open http://localhost:4173${openPath}`);

const child = spawn(
	'npm',
	[
		'exec',
		'--',
		'vite',
		'preview',
		'--open',
		openPath,
		'--bypass-lock',
	],
	{
		stdio: 'inherit',
		env,
		cwd: root,
		shell: true,
	},
);

child.on('exit', (code) => process.exit(code ?? 0));