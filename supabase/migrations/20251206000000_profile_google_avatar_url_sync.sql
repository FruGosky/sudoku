-- Store Google profile picture on profiles so other users can display it (not only from own JWT).

create or replace function public.google_avatar_from_user_meta(meta jsonb)
returns text
language sql
immutable
as $$
	select nullif(
		trim(
			coalesce(
				meta ->> 'avatar_url',
				meta ->> 'picture',
				meta ->> 'avatar'
			)
		),
		''
	);
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
	raw_name text;
	fallback text;
	google_pic text;
begin
	raw_name := coalesce(
		nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
		nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
		''
	);
	if raw_name <> '' and char_length(raw_name) <= 20 then
		fallback := raw_name;
	else
		fallback := left(split_part(coalesce(new.email, 'player'), '@', 1), 20);
	end if;
	if fallback = '' then
		fallback := 'Player';
	end if;

	google_pic := public.google_avatar_from_user_meta(new.raw_user_meta_data);

	insert into public.profiles (id, display_name, google_avatar_url)
	values (new.id, fallback, google_pic);
	return new;
end;
$$;

update public.profiles p
set google_avatar_url = public.google_avatar_from_user_meta(u.raw_user_meta_data)
from auth.users u
where p.id = u.id
	and p.avatar_source = 'google'
	and p.google_avatar_url is null
	and public.google_avatar_from_user_meta(u.raw_user_meta_data) is not null;