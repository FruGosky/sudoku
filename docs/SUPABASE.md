# Supabase backend (global scoreboard + history sync)

The PWA stays on **GitHub Pages**. Supabase hosts **Auth**, **Postgres**, and **RLS**.

## 1. Create project

1. [supabase.com](https://supabase.com) → New project.
2. **SQL Editor** → run migrations in order:
   - [`20251205120000_initial_backend.sql`](../supabase/migrations/20251205120000_initial_backend.sql)
   - [`20251205130000_profile_username_chosen.sql`](../supabase/migrations/20251205130000_profile_username_chosen.sql) (custom username; run even if you already applied the first file)
   - [`20251205200000_profile_avatar_storage.sql`](../supabase/migrations/20251205200000_profile_avatar_storage.sql) (custom profile photos → Storage bucket `avatars`)
   - [`20251205210000_profile_avatar_source.sql`](../supabase/migrations/20251205210000_profile_avatar_source.sql) (`avatar_source`: Google / custom / initials)
   - [`20251205220000_admin_profile_edit.sql`](../supabase/migrations/20251205220000_admin_profile_edit.sql) (admins can edit any profile + avatar in Storage)
   - [`20251205230000_admin_emails_manage.sql`](../supabase/migrations/20251205230000_admin_emails_manage.sql) (admins can list/add/remove `app_admin_emails` from the in-game **Admins** page)
   - [`20251205240000_admin_self_bootstrap_insert.sql`](../supabase/migrations/20251205240000_admin_self_bootstrap_insert.sql) (optional: first sign-in seeds empty `app_admin_emails`)
   - [`20251206000000_profile_google_avatar_url_sync.sql`](../supabase/migrations/20251206000000_profile_google_avatar_url_sync.sql) (persist Google avatar URL on `profiles` for other viewers)
   - [`20251206120000_match_history_select_public.sql`](../supabase/migrations/20251206120000_match_history_select_public.sql) (public read of match history for profiles)
   - [`20251206130000_daily_puzzle.sql`](../supabase/migrations/20251206130000_daily_puzzle.sql) (daily scores + `profiles.dailies_played`)
   - [`20251206140000_match_history_puzzle_snapshot.sql`](../supabase/migrations/20251206140000_match_history_puzzle_snapshot.sql) (replay layouts on `match_history`)
   - [`20251206150000_daily_score_one_attempt.sql`](../supabase/migrations/20251206150000_daily_score_one_attempt.sql) (one scored daily per day; no score updates)
   - [`20251207140000_admin_leaderboard_delete.sql`](../supabase/migrations/20251207140000_admin_leaderboard_delete.sql) (admins can remove leaderboard rows in-game)
   - Admin users list + pagination + profile staff badges (migrations `20251207153000` … `20251207170000`)

**Admin model**

| Source | Role |
|--------|------|
| `VITE_ADMIN_EMAILS` (`.env.local` + GitHub Actions secret `VITE_ADMIN_EMAILS`) | **Permanent** admins — always see admin UI after deploy; listed on **Admins** page |
| `app_admin_emails` table | **Extra** admins — add/remove via **Admins** (`/admin`) in the game |

**Owner badges on profiles** use `app_owner_emails` (same emails as `VITE_ADMIN_EMAILS`). Seed once:

```sql
insert into public.app_owner_emails (email) values
  ('you@example.com')
on conflict (email) do nothing;
```

Permanent admins are mirrored into Supabase on sign-in (so profile/avatar edits work). **Bootstrap once** in SQL if mirror fails:

```sql
insert into public.app_admin_emails (email) values
  ('you@example.com')
on conflict (email) do nothing;
```

Changing permanent admins: update `VITE_ADMIN_EMAILS`, redeploy (push to `main` / run Pages workflow). Players are unaffected.

## 2. Sign-in providers

Players can use **Google** or **email + password** (or both on the same project). The game uses Supabase Auth; profiles and scores still key off `auth.users.id`.

### Email + password (free built-in mail)

No paid SMTP is required to start. On the Supabase **free** plan, **Authentication → Email** sends confirm and reset messages through Supabase’s default mailer (fine for testing and low traffic).

1. **Authentication → Providers → Email** → Enable.
2. Leave **Custom SMTP** off unless you outgrow the default sender.
3. **Confirm email**: leave **on** for production (players must click the link once after sign-up). For faster local testing you can turn it **off** temporarily.
4. Re-use the same **Site URL** and **Redirect URLs** as in the Google section below so confirm/reset links return to your game.

In the app: home or account menu → **Sign in with email** → create account or sign in; **Forgot password** uses the same redirect URLs.

### Google OAuth

#### Google Cloud Console

1. APIs & Services → **Credentials** → Create **OAuth client ID** (Web application).
2. **Authorized JavaScript origins**
   - `http://localhost:5173` (Vite dev)
   - `https://<user>.github.io` (if needed)
   - Your exact Pages URL, e.g. `https://<user>.github.io`
3. **Authorized redirect URIs**
   - Supabase callback from **Authentication → Providers → Google**, e.g.  
     `https://<PROJECT_REF>.supabase.co/auth/v1/callback`

#### Supabase dashboard

1. **Authentication → Providers → Google** → Enable, paste Client ID + Secret.
2. **Authentication → URL configuration**
   - **Site URL**: production game URL, e.g. `https://<user>.github.io/sudoku/`
   - **Redirect URLs** (allow list):
     - `http://localhost:5173/**`
     - `https://<user>.github.io/sudoku/**`
     - `com.frugosky.sudoku://auth/callback`
     - `com.frugosky.sudoku://**` (wildcard — needed if Supabase appends extra query params)

Google OAuth **client** redirect URIs stay Supabase-only (`…/auth/v1/callback`). The custom scheme is only the post-login return URL into the installed app.

### Capacitor (Google Play) sign-in

The Android app opens Google OAuth in the system browser, then Supabase redirects to `com.frugosky.sudoku://auth/callback?code=…`, which reopens the app and exchanges the code for a session. Web / GitHub Pages keep the normal in-tab redirect; no separate backend.

After changing auth code: `npm run build`, `npx cap sync`, reinstall from Android Studio.

## 3. App env vars

| Variable | Where |
|----------|--------|
| `VITE_SUPABASE_URL` | Project **Settings → API → Project URL** |
| `VITE_SUPABASE_ANON_KEY` | **Settings → API → anon public** |

Local: copy [`.env.example`](../.env.example) → `.env.local`.

Production: GitHub repo **Settings → Secrets → Actions**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The Pages workflow passes these into `npm run build:gh-pages`.

## 4. Verify

1. `npm run dev` with `.env.local` set.
2. Home → **Sign in with email** or **Continue with Google**.
3. Win a puzzle → row on global **Leaderboard** when signed in.
4. **Match history** merges after sign-in; new games sync online.

If env vars are missing, the game runs **offline-only** (same as before).

## Reset test data

Supabase **SQL Editor** → run [`supabase/scripts/wipe_test_data.sql`](../supabase/scripts/wipe_test_data.sql).

That script also adds `username_chosen` if you skipped the second migration. It clears leaderboard + match history and resets profile names so you can pick a custom username again. Your Google sign-in stays.

Then in the browser (same site you play on):

1. Sign out in the game (optional but clean).
2. Clear **local** scores so the device does not show old names: DevTools → Application → Local Storage → remove keys starting with `sudoku.` (or “Clear site data” for localhost / your Pages URL).
3. Sign in again → **Choose your username** → play a new win so the global board has rows under the new name.

The global leaderboard shows `profiles.display_name` (your custom username), not your Google name.

To remove **all** accounts too, uncomment `delete from auth.users;` at the bottom of the wipe script.

## Schema overview

- `profiles` — display name + optional `avatar_path` (1:1 with `auth.users`)
- Storage `avatars` — public read; signed-in users upload `{user_id}/avatar.jpg` only
- `leaderboard_entries` — one personal best per user × mode × difficulty
- `match_history` — per-user log; `client_id` dedupes device uploads; **public read** (profile / leaderboard visibility); insert still own-row only
- RPC `upsert_leaderboard_entry` — same tie-break as the client