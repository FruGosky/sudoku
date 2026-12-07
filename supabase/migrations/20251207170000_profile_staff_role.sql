-- Public staff badges on profiles (owner vs admin) + owner email allowlist.

create table public.app_owner_emails (
	email text primary key,
	constraint app_owner_emails_lowercase check (email = lower(trim(email)))
);

alter table public.app_owner_emails enable row level security;
revoke all on table public.app_owner_emails from anon, authenticated;

comment on table public.app_owner_emails is
	'Permanent owners (mirror VITE_ADMIN_EMAILS). Seed via SQL; used for public Owner badges.';

alter table public.app_admin_emails
	add column if not exists is_owner boolean not null default false;

-- Admins may only grant non-owner rows from the app.
drop policy if exists app_admin_emails_insert_admin on public.app_admin_emails;

create policy app_admin_emails_insert_admin
	on public.app_admin_emails
	for insert
	to authenticated
	with check (public.is_app_admin() and is_owner = false);

create or replace function public.ensure_my_owner_admin_record()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
	em text;
begin
	em := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
	if em = '' then
		return;
	end if;
	if not exists (
		select 1 from public.app_owner_emails o where o.email = em
	) then
		return;
	end if;

	insert into public.app_admin_emails (email, is_owner)
	values (em, true)
	on conflict (email) do update
	set is_owner = true;
end;
$$;

revoke all on function public.ensure_my_owner_admin_record() from public;
grant execute on function public.ensure_my_owner_admin_record() to authenticated;

create or replace function public.profile_staff_role(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
	select case
		when exists (
			select 1
			from public.app_admin_emails a
			inner join auth.users u on lower(trim(coalesce(u.email, ''))) = a.email
			where u.id = p_user_id and a.is_owner
		) then 'owner'
		when exists (
			select 1
			from public.app_admin_emails a
			inner join auth.users u on lower(trim(coalesce(u.email, ''))) = a.email
			where u.id = p_user_id
		) then 'admin'
		else null
	end;
$$;

revoke all on function public.profile_staff_role(uuid) from public;
grant execute on function public.profile_staff_role(uuid) to anon, authenticated;

-- Paginated admin user list: include is_owner from app_admin_emails.
-- Return type changed (added is_owner) — must drop before recreate.

drop function if exists public.list_users_for_admin(integer, integer);
drop function if exists public.list_users_for_admin();

create or replace function public.list_users_for_admin(
	p_limit integer default 25,
	p_offset integer default 0
)
returns table (
	id uuid,
	email text,
	display_name text,
	username_chosen boolean,
	avatar_path text,
	avatar_source text,
	google_avatar_url text,
	updated_at timestamptz,
	joined_at timestamptz,
	member_number bigint,
	is_db_admin boolean,
	is_owner boolean
)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
	safe_limit integer;
	safe_offset integer;
begin
	if not public.is_app_admin() then
		return;
	end if;

	safe_limit := greatest(1, least(coalesce(p_limit, 25), 50));
	safe_offset := greatest(coalesce(p_offset, 0), 0);

	return query
	select *
	from (
		select
			p.id,
			u.email::text,
			p.display_name,
			p.username_chosen,
			p.avatar_path,
			p.avatar_source::text,
			p.google_avatar_url,
			p.updated_at,
			u.created_at as joined_at,
			row_number() over (order by u.created_at asc, p.id asc) as member_number,
			exists (
				select 1
				from public.app_admin_emails a
				where a.email = lower(trim(coalesce(u.email, '')))
			) as is_db_admin,
			exists (
				select 1
				from public.app_admin_emails a
				where a.email = lower(trim(coalesce(u.email, '')))
					and a.is_owner
			) as is_owner
		from public.profiles p
		inner join auth.users u on u.id = p.id
	) ranked
	order by ranked.joined_at desc, ranked.id desc
	limit safe_limit
	offset safe_offset;
end;
$$;

revoke all on function public.list_users_for_admin(integer, integer) from public;
grant execute on function public.list_users_for_admin(integer, integer) to authenticated;