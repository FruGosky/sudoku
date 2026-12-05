-- Avatar display mode: Google photo, custom upload, or initials only.

create type public.avatar_source as enum ('google', 'custom', 'initials');

alter table public.profiles
	add column if not exists avatar_source public.avatar_source not null default 'google',
	add column if not exists google_avatar_url text;

update public.profiles
set avatar_source = 'custom'
where avatar_path is not null;