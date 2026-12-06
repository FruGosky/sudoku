# Sudoku — game reference

Single-page Sudoku for browser (PWA). Offline-first: puzzles and saves run on the device.

---

## Tech stack

| Layer | Choice |
|--------|--------|
| UI | React 19, TypeScript, Mantine 9 |
| Build | Vite 8, PWA (`vite-plugin-pwa`) |
| State | Zustand |
| Logic | Pure TS in `src/engine/` (no React) |
| Save | `localStorage` via `GamePersistencePort` |

---

## How to run

```bash
npm install
npm run dev          # http://localhost:5173
npm run test         # vitest (engine, store, pad, keyboard)
npm run build        # production → dist/
npm run preview      # serve dist locally
```

---

## Publishing (share a link)

### GitHub Pages + Supabase

| | **GitHub Pages** | **Supabase** |
|--|------------------|--------------|
| **Hosts** | Static PWA (`dist/`) | Auth, Postgres, RLS |
| **Cost** | Free for public repos | Free tier often enough at hobby scale |
| **This project** | **Frontend** | **Optional** global scoreboard + history sync |

The game is a **static** Vite build served from a CDN. Puzzle generation and in-progress saves stay on the device. When `VITE_SUPABASE_*` env vars are set, signed-in players sync scores and match history — see [SUPABASE.md](SUPABASE.md).

**Railway** (or any Node host) is an alternative if you later want a custom API in-repo; v1 uses the Supabase client + SQL migration in [`supabase/migrations/`](../supabase/migrations/).

### Deploy to GitHub Pages

1. Push the repo to GitHub (repo name e.g. `sudoku`).
2. Repo **Settings → Pages → Build and deployment**: Source = **GitHub Actions**.
3. Push to `main` / `master` — workflow [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) builds with `VITE_BASE_PATH=/<repo-name>/` and deploys.
4. Share the URL from the Actions / Pages tab.

**In-app paths** (History API; work in the installed PWA too):

| Path | Screen |
|------|--------|
| `/` | Home |
| `/daily` | Daily puzzle hub (today’s board, leaderboards) |
| `/replay/<match-id>` | Open a shared puzzle from match history (Supabase row id) |
| `/game` | Active puzzle (redirects home if nothing to resume) |
| `/profile/<user-id>` | Player profile (shareable; your own id when signed in) |
| `/admin` | Admin list (signed-in permanent or Supabase admin) |

On GitHub Project Pages, prefix with the repo base (e.g. `https://<user>.github.io/sudoku/profile/<uuid>`). Direct visits rely on `404.html` (copy of `index.html`) and the service worker `navigateFallback`.

Manual build (if repo name is `sudoku`):

```bash
npm run build:gh-pages   # uses base /sudoku/
```

If the repo has a **different name**, set `VITE_BASE_PATH=/<repo-name>/` when building.

### Other ways to share temporarily

- `npm run build && npm run preview` on your machine + tunnel (ngrok, etc.)
- Zip `dist/` and host on any static host (Cloudflare Pages, Netlify — same idea as Pages)

### PWA (installable app)

This project ships as a **Progressive Web App** via [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/). No native wrapper is required for install-from-browser.

**What’s included**

- Web app manifest (`name`, icons 192/512, `standalone`, theme colors)
- Service worker (precache hashed JS/CSS/assets; **network-first HTML** so normal refresh picks up new deploys; offline shell after first visit)
- Navigation fallback scoped to `VITE_BASE_PATH` (works on GitHub Project Pages subpaths)
- Header **install** control (`InstallAppButton`) when the browser fires `beforeinstallprompt`
- Icons generated at build time from `public/pwa-icon.svg` (`npm run generate-pwa-icons`)

**Verify locally**

```bash
npm run build
npm run preview          # http://localhost:4173/

npm run build:gh-pages
npm run preview            # detects /sudoku/ base → http://localhost:4173/sudoku/
```

Do **not** open `http://localhost:4173/` after a **gh-pages** build — assets live under `/sudoku/`. `npm run preview` reads `dist/index.html` and sets the matching base automatically.

Open DevTools → **Application** → Manifest / Service workers. Use Lighthouse “Progressive Web App” if you want a checklist.

**Mobile stores later**

The same `dist/` folder can be wrapped with **Capacitor** for Google Play / App Store when you’re ready; PWA remains the default distribution path until then. Profile links stay ordinary HTTPS URLs on your hosted origin — in a **Trusted Web Activity** or Capacitor **WebView**, enable **Android App Links** / Digital Asset Links (and iOS Universal Links if needed) so `https://your-domain/.../profile/...` opens the installed app. In-app navigation already uses those paths; no extra routing layer is required beyond store wrapper config.

---

## Game modes

### Classic
Standard sudoku with clue count by difficulty.

### Killer
- Same sudoku rules (row, column, 3×3 box).
- **Cage sums** (dashed outlines) plus some **givens** by difficulty (fewer than classic):
  - Killer Easy: ~24–31 givens (about classic Hard)
  - Killer Medium: ~17–23
  - Killer Hard: ~10–16
- Each cage: digits must **sum** to the label (same sudoku row/column/box rules; digits may repeat in one cage when they sit in different 3×3 boxes).
- Cages are mostly **2–3 cells**, up to **2 cages of 4** per puzzle.
- Pick **Classic** or **Killer** in the **New game** modal.

---

## Rules

- **Grid:** 9×9, nine 3×3 boxes.
- **Lives:** 3 mistakes → game over.
- **Givens:** Locked at start.
- **Correct entry:** Locks like a given (same look as givens).
- **Wrong entry:** Red digit, −1 life; underlying **notes** kept.
- **Clear wrong:** Any digit 1–9 on that cell clears the wrong value back to notes (no extra life cost).
- **Win:** All cells filled correctly.
- **Difficulty:** Easy / Medium / Hard by **number of givens** (clue count).

Approximate givens:

| Mode | Clues |
|------|--------|
| Easy | 40–46 |
| Harder | Medium 32–39, Hard 24–31 |

---

## Scoring

Wins produce a five-digit score from cells you solved, time, variant (classic / killer), and difficulty. Leaderboard upsert uses the same breakdown. Design goals, formula, and how to recalibrate constants are documented in **[SCORING.md](SCORING.md)**.

---

## Notes

- Toggle: **N**, **Tab**, or **✎** on the pad (first key before `1`).
- Pad in notes mode: digit keys **outlined**; in value mode: **filled** when armed.
- Notes button: **filled** when notes ON (green dot), **outlined** when OFF (red dot).
- In note mode: tap 1–9 to **toggle** a note in a cell.
- **Invalid notes (red):** Only from **your locked correct** cells in same row, column, or box — never from hidden solution.
- After a correct placement, that digit is **removed from notes** in peers.

---

## Input

### Keyboard

| Input | Action |
|--------|--------|
| 1–9 | Place or note (mode-dependent) |
| N / Tab | Toggle notes mode |
| ↑ ↓ ← → | Move selection |
| Escape | Clear selection |

### Mouse / touch

- Click cell → select.
- Click outside grid (not pad) → deselect.
- With no selection: tap digit on pad → **arm** digit; tap cells to stamp.
- Armed digit again → disarm.

### Completed digits

When all **9** of a digit are locked correctly, that key **hides** from the pad; input for that digit is disabled.

---

## UI highlights

- Row / column / box highlight on selection.
- Same-digit highlight (stronger on values, bolder notes).
- Selected cell: darker tint in the same color family (blue peers / yellow same-digit).
- Toolbar: **Difficulty | lives | New game** (one row).
- **New game:** Modal with outlined difficulty buttons, selected = filled; outside click = continue.
- Win modal: confetti, no dismiss except **Play again**.
- Lose modal: desaturated background, hearts shake; no rain (removed for performance).
- Header: sound toggle (bell), theme toggle (sun/moon SVG).

---

## Sound (Web Audio)

Stored preference: `localStorage` key `sudoku.soundsEnabled`.

| Event | Sound |
|--------|--------|
| Correct place | Short click |
| Complete all 9 of a digit | Extra chime after place |
| Wrong | Low buzz |
| Win | Short arpeggio |
| Lose | Descending motif |

---

## Persistence

- Autosave in progress games to `localStorage` (`sudoku.savedGame.v1`).
- On load: **Continue** vs **New game** if a save exists.
- Win/lose clears save.

Future: implement `GamePersistencePort` for cloud without changing the store.

---

## Project layout

```
src/
  engine/          # Generator, moves, notes, highlights, completed digits
  stores/          # useSudokuStore
  persistence/     # localStorage adapter + port interface
  components/      # Board, pad, toolbar, hints
  modals/          # Continue, new game, win, lose
  audio/           # gameSounds, soundSettings
  providers/       # Mantine, keyboard shortcuts
  icons/           # UI SVG icons
```

---

## Roadmap (not in v1)

- **Capacitor** — Google Play / App Store wrapper around same `dist/`
- **Killer Sudoku** — cages + sums in engine + UI
- **Ads / IAP** — behind interfaces, likely with Capacitor
- **Cloud save / accounts** — new `GamePersistencePort` implementation
- **Timer, undo, hints** — deferred

---

## Armed digit vs selection

| State | Pad tap behavior |
|--------|-------------------|
| Cell selected | Applies to that cell |
| No selection | Arms/disarms digit for stamping |

---

## Credits

Built as a browser-first Sudoku with mobile-friendly pad and PWA install support.