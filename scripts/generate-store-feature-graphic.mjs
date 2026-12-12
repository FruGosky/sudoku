import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const iconPath = join(publicDir, 'pwa-icon.svg');
const svgPath = join(publicDir, 'store-feature-graphic.svg');
const outPath = join(publicDir, 'play-feature-graphic-1024x500.png');

if (!existsSync(iconPath)) {
	console.warn('generate-store-feature-graphic: pwa-icon.svg missing');
	process.exit(1);
}

const iconInner = readFileSync(iconPath, 'utf8')
	.replace(/^<svg[^>]*>/, '')
	.replace(/<\/svg>\s*$/, '');

const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="500" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1c7ed6"/>
      <stop offset="1" stop-color="#228be6"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <rect x="72" y="110" width="280" height="280" rx="48" fill="#fff" opacity="0.12"/>
  <svg x="72" y="110" width="280" height="280" viewBox="0 0 512 512" fill="none" aria-hidden="true">
${iconInner
	.split('\n')
	.map((line) => (line ? `\t${line}` : line))
	.join('\n')}
  </svg>
  <text x="400" y="210" font-family="system-ui,Segoe UI,sans-serif" font-size="72" font-weight="700" fill="#fff">Sudoku</text>
  <text x="400" y="275" font-family="system-ui,Segoe UI,sans-serif" font-size="36" font-weight="600" fill="#e7f5ff">Classic &amp; Killer</text>
  <text x="400" y="330" font-family="system-ui,Segoe UI,sans-serif" font-size="26" font-weight="500" fill="#d0ebff">Daily puzzles · Notes · Leaderboards</text>
</svg>
`;

writeFileSync(svgPath, bannerSvg);

const sharp = (await import('sharp')).default;
await sharp(Buffer.from(bannerSvg)).resize(1024, 500).png().toFile(outPath);
console.log(`wrote ${svgPath}`);
console.log(`wrote ${outPath}`);