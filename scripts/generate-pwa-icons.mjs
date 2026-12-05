import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const svgPath = join(publicDir, 'pwa-icon.svg');

if (!existsSync(svgPath)) {
	console.warn('generate-pwa-icons: pwa-icon.svg missing, skipping');
	process.exit(0);
}

let sharp;
try {
	sharp = (await import('sharp')).default;
} catch {
	console.warn('generate-pwa-icons: sharp not installed, skipping PNG icons');
	process.exit(0);
}

const svg = readFileSync(svgPath);
for (const size of [180, 192, 512]) {
	const out = join(publicDir, `pwa-${size}.png`);
	await sharp(svg).resize(size, size).png().toFile(out);
	console.log(`wrote ${out}`);
}