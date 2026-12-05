-- Wipe test scores/history. Run in Supabase → SQL Editor.
-- Safe if you only ran the first migration (adds username_chosen when missing).

alter table public.profiles
	add column if not exists username_chosen boolean not null default false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
	insert into public.profiles (id, display_name, username_chosen)
	values (new.id, 'Player', false);
	return new;
end;
$$;

truncate table public.match_history;
truncate table public.leaderboard_entries;

update public.profiles
set
	display_name = 'Player',
	username_chosen = false,
	updated_at = now();

-- Optional: delete every account (sign-ins + all game data):
-- delete from auth.users;