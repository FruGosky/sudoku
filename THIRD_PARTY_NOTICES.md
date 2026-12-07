# Third-party notices

This application bundles open-source software and icon glyphs. The Sudoku game logic, UI, and branding (except items listed below) are proprietary — see [README.md](README.md#license).

## npm packages (runtime)

The following dependencies ship in the production browser bundle (direct and transitive). Licenses permit commercial use; MIT and similar licenses typically require retaining copyright notices in distributions — this file satisfies that for source releases.

| Package | License | Project |
|---------|---------|---------|
| React / React DOM | MIT | https://github.com/facebook/react |
| @mantine/core, @mantine/hooks | MIT | https://github.com/mantinedev/mantine |
| zustand | MIT | https://github.com/pmndrs/zustand |
| @supabase/supabase-js | MIT | https://github.com/supabase/supabase-js |
| canvas-confetti | ISC | https://github.com/catdad/canvas-confetti |
| clsx | MIT | https://github.com/lukeed/clsx |
| tslib | 0BSD | https://github.com/Microsoft/tslib |

Other transitive packages (Floating UI, focus-trap utilities, etc.) are MIT or 0BSD. Regenerate a full list locally:

```bash
npx license-checker --production --csv
```

## UI icons

Toolbar and UI icons use paths from **Microsoft Fluent UI System Icons** (Fluent set via Iconify catalog), **MIT License**:

https://github.com/microsoft/fluentui-system-icons

Embedded as inline SVG in `src/icons/UiIcons.tsx`.

## Sound

Game feedback sounds are synthesized at runtime with the Web Audio API (no audio samples).

## Service worker

The PWA service worker is built with **Workbox** (Apache-2.0) via `vite-plugin-pwa` during production builds.