# Sudoku

Cross-platform sudoku (browser + **installable PWA**) built with React, Vite, TypeScript, and Mantine. Play in the browser or **Install** from the header (Android/desktop Chrome); on iPhone use **Share → Add to Home Screen**.

### Version (for agents)

Semver in **`package.json`** (shown in UI as `v…`). After **any** code/docs change: bump **patch** (`1.1.0` → `1.1.1`). Bump **minor** to `1.2.0` only when the user asks (reset patch to `0`). **Major** (`2.0.0`) only for breaking changes — ask first (reset minor/patch to `0`).

**Full reference:** [docs/GAME.md](docs/GAME.md) (rules, controls, architecture, publishing).

## Play locally

```bash
npm install
npm run dev
```

```bash
npm run test             # game logic + UI regression suite
npm run test:watch       # vitest in watch mode

npm run build
npm run preview          # http://localhost:4173/

npm run build:gh-pages
npm run preview          # GitHub-style URL: http://localhost:4173/sudoku/
```

## Publish (share a link)

**GitHub Pages** hosts the static PWA. **Supabase** (optional) powers Google sign-in, global leaderboard, and synced match history — see [docs/SUPABASE.md](docs/SUPABASE.md). Without Supabase env vars, play stays offline-only on the device. See [docs/GAME.md — Publishing](docs/GAME.md#publishing-share-a-link).

Push to GitHub, enable **Pages → GitHub Actions**, then open `https://<user>.github.io/<repo>/`.

### Install as an app (PWA)

After deploy, open the site on **HTTPS** (GitHub Pages qualifies). The service worker caches the app shell so puzzles work **offline** once loaded.

| Platform | How to install |
|----------|----------------|
| **Android / Chrome** | Tap **↓** in the header when offered, or browser menu → *Install app* |
| **iPhone / iPad** | Safari → **Share** → **Add to Home Screen** |
| **Desktop Chrome** | Install icon in the address bar or header ↓ |

Requires a production build (`npm run build` or `npm run build:gh-pages`). See [docs/GAME.md — PWA](docs/GAME.md#pwa-installable-app).

## Controls

- **1–9** — place value or toggle note (depends on Notes mode)
- **N / Tab** — toggle Notes mode
- **Arrow keys** — move selection
- **Escape** — clear cell selection
- **Mobile:** tap outside the grid, toggle a digit on the pad, then tap cells to stamp; tap a cell to select it normally

## Rules (v1)

- 3 lives (mistakes)
- Notes with gray invalid-red when they conflict with **your** locked correct cells in the same row, column, or box
- Wrong placements stay editable; any digit clears a wrong value back to notes
- Easy / medium / hard by clue count

## Architecture

- [`src/engine/`](src/engine/) — pure puzzle logic (no React)
- [`src/stores/useSudokuStore.ts`](src/stores/useSudokuStore.ts) — game orchestration
- [`src/persistence/`](src/persistence/) — `GamePersistencePort` (localStorage today)
- [`src/cloud/`](src/cloud/) — Supabase auth + sync (hybrid with local leaderboard/history)
- [`supabase/migrations/`](supabase/migrations/) — Postgres schema + RLS

### Global scoreboard (Supabase)

1. Create a Supabase project and run the SQL migration.
2. Enable Google OAuth ([docs/SUPABASE.md](docs/SUPABASE.md)).
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` (dev) and GitHub Actions secrets (prod).

In-progress saves remain **local only** (`GamePersistencePort`).

## Future extension points

### Google Play / App Store (Capacitor)

1. `npm install @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap init` and point `webDir` to `dist`
3. `npm run build && npx cap sync`
4. Open Android Studio; reuse the same responsive UI

No game logic changes required.

### Cloud in-progress save

Implement `GamePersistencePort` in [`src/persistence/`](src/persistence/) with your API and swap the export in [`src/persistence/index.ts`](src/persistence/index.ts).

### Monetization (ads / IAP)

Add Capacitor plugins behind small interfaces (e.g. `MonetizationPort`) so the core store never imports store SDKs directly.

### Killer sudoku

Extend `src/engine/` with cage types, sum validation, and a killer generator; add cage overlay components. Classic mode stays unchanged.

## Armed digit vs selection

With **no cell selected**, tapping a number on the pad **arms** that digit (highlighting all matching cells). Tap the same number again to disarm. With a **cell selected**, the pad applies to that cell instead.