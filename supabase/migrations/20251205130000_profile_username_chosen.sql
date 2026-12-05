-- Let players pick their own display name instead of defaulting from Google.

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