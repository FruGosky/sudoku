<p align="center">
  <img src="public/pwa-icon.svg" width="128" height="128" alt="Sudoku app icon" />
</p>

<p align="center">
  <strong>Classic &amp; Killer Sudoku</strong><br />
  Notes, lives, timer, daily puzzles, leaderboards, and replays.<br />
  Installable PWA — works offline after the first visit.
</p>

<p align="center">
  <a href="https://frugosky.github.io/sudoku/">
    <img src="https://img.shields.io/badge/Play-Sudoku_online-228be6?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play Sudoku online" />
  </a>
</p>

<p align="center">
  <a href="https://frugosky.github.io/sudoku/"><strong>frugosky.github.io/sudoku</strong></a>
</p>

<p align="center">
  <a href="https://github.com/FruGosky/sudoku/actions/workflows/deploy-pages.yml"><img src="https://github.com/FruGosky/sudoku/actions/workflows/deploy-pages.yml/badge.svg" alt="Deploy status" /></a>
  <img src="https://img.shields.io/github/package-json/v/FruGosky/sudoku?style=flat-square&label=version" alt="Version from package.json" />
  <img src="https://img.shields.io/badge/license-Proprietary-red?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/PWA-enabled-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA" />
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" /></a>
  <a href="https://mantine.dev/"><img src="https://img.shields.io/badge/Mantine-9-339AF0?style=flat-square" alt="Mantine" /></a>
  <a href="https://zustand.docs.pmnd.rs/"><img src="https://img.shields.io/badge/Zustand-5-764ABC?style=flat-square" alt="Zustand" /></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-optional-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" /></a>
  <a href="https://vitest.dev/"><img src="https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" /></a>
</p>

---

## About the puzzles

### Classic Sudoku

A **9×9** grid divided into nine **3×3** boxes. Place digits **1–9** so each **row**, **column**, and **box** contains every digit exactly once.

The app **generates puzzles on your device**, gives you **3 lives**, and supports pencil **notes** with conflict hints when a note clashes with your correct fills.

### Killer Sudoku

Same sudoku rules, plus **cages** (dashed outlines). Digits in a cage must **add up** to the small number in the corner — and still obey row, column, and box rules.

Fewer starting givens than classic; difficulty runs **Easy → Hard**. Pick **Classic** or **Killer** in the **New game** dialog.

---

## Features

- **Classic & Killer** — Easy / Medium / Hard
- **Daily puzzle** hub with shared board and leaderboards
- **Scoring** from time, difficulty, and variant — [SCORING.md](docs/SCORING.md)
- **Optional cloud** — Google sign-in, global leaderboard, synced history — [SUPABASE.md](docs/SUPABASE.md)
- **Offline-first** — generation and in-progress saves stay local
- **PWA install** — Chrome/Android install button; iOS **Share → Add to Home Screen**
- **Shareable** profile URLs and match **replays**

---

## Tech stack

- **UI** — [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Mantine 9](https://mantine.dev/)
- **State** — [Zustand](https://zustand.docs.pmnd.rs/); puzzle logic in [`src/engine/`](src/engine/)
- **Build** — [Vite 8](https://vite.dev/), [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox)
- **Backend** (optional) — [Supabase](https://supabase.com/) — Auth, Postgres, RLS — [`supabase/migrations/`](supabase/migrations/)
- **Polish** — canvas-confetti on win; Web Audio SFX (no samples)
- **Icons** — [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons) (MIT) in [`src/icons/UiIcons.tsx`](src/icons/UiIcons.tsx)

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) · [docs/GAME.md](docs/GAME.md)

---

## Development

```bash
git clone https://github.com/FruGosky/sudoku.git
cd sudoku
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run test         # vitest
npm run build        # production → dist/
npm run preview      # http://localhost:4173/

npm run build:gh-pages
npm run preview      # GitHub-style base: /sudoku/
```

Optional cloud in dev: copy [`.env.example`](.env.example) → `.env.local` and set `VITE_SUPABASE_*` ([guide](docs/SUPABASE.md)).

### Versioning

| Field | In `package.json` | When to bump |
|-------|-------------------|--------------|
| **App** | `"version"` (semver) | After any code/config/docs change in the repo (including agent sessions). |
| **Privacy policy** | `"privacyPolicyVersion"` | **Only** when the privacy policy document changes (`public/privacy/index.html` + in-app copy in `src/legal/PrivacyPolicyDocument.tsx`). Independent of app releases. |

Signed-in users must accept the current `privacyPolicyVersion` (stored on their profile). Bumping it shows the in-app acceptance modal again.

---

## Deploy (GitHub Pages)

1. Enable **Settings → Pages → Build and deployment → GitHub Actions** ([workflow](.github/workflows/deploy-pages.yml)).
2. Add secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for production auth/leaderboard.
3. Share [frugosky.github.io/sudoku](https://frugosky.github.io/sudoku/) (or `https://<user>.github.io/<repo>/`).

Different repo name? Set `VITE_BASE_PATH=/<repo-name>/` when building — [Publishing docs](docs/GAME.md#publishing-share-a-link).

---

## Controls

| Key | Action |
| --- | --- |
| `1`–`9` | Place digit or toggle note (Notes mode) |
| `N` / `Tab` | Toggle **Notes** |
| `↑` `↓` `←` `→` | Move selection |
| `Esc` | Clear selection |

**Mobile:** arm a digit from the pad, or select a cell first — [GAME.md](docs/GAME.md).

---

## Project layout

```text
src/engine/       Puzzle generation, killer cages, validation
src/stores/       Game state (Zustand)
src/cloud/        Supabase auth & sync
src/persistence/  Local save (GamePersistencePort)
supabase/         SQL migrations + RLS
```

---

## License

- **App code** — proprietary (`UNLICENSED` in `package.json`). All rights reserved.
- **Bundled open source** — [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) (MIT, ISC, Apache-2.0, 0BSD, …).

<p align="center">
  <a href="https://frugosky.github.io/sudoku/"><strong>Play Sudoku</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/FruGosky/sudoku/issues"><strong>Report an issue</strong></a>
</p>