-- Search + staff filter for admin user list (new RPC signature).

drop function if exists public.list_users_for_admin(integer, integer);
drop function if exists public.list_users_for_admin(integer, integer, text, text);

create or replace function public.list_users_for_admin(
	p_limit integer default 25,
	p_offset integer default 0,
	p_search text default null,
	p_staff_filter text default 'all'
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
	safe_filter text;
	safe_search text;
begin
	if not public.is_app_admin() then
		return;
	end if;

	safe_limit := greatest(1, least(coalesce(p_limit, 25), 50));
	safe_offset := greatest(coalesce(p_offset, 0), 0);
	safe_filter := lower(trim(coalesce(p_staff_filter, 'all')));
	if safe_filter not in ('all', 'user', 'admin', 'owner') then
		safe_filter := 'all';
	end if;
	safe_search := trim(coalesce(p_search, ''));

	return query
	select
		ranked.id,
		ranked.email,
		ranked.display_name,
		ranked.username_chosen,
		ranked.avatar_path,
		ranked.avatar_source,
		ranked.google_avatar_url,
		ranked.updated_at,
		ranked.joined_at,
		ranked.member_number,
		ranked.is_db_admin,
		ranked.is_owner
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
			(
				exists (
					select 1
					from public.app_owner_emails o
					where o.email = lower(trim(coalesce(u.email, '')))
				)
				or exists (
					select 1
					from public.app_admin_emails a
					where a.email = lower(trim(coalesce(u.email, '')))
						and a.is_owner
				)
			) as is_owner
		from public.profiles p
		inner join auth.users u on u.id = p.id
	) ranked
	where
		(
			safe_filter = 'all'
			or (safe_filter = 'owner' and ranked.is_owner)
			or (
				safe_filter = 'admin'
				and ranked.is_db_admin
				and not ranked.is_owner
			)
			or (
				safe_filter = 'user'
				and not ranked.is_db_admin
				and not ranked.is_owner
			)
		)
		and (
			safe_search = ''
			or ranked.display_name ilike '%' || safe_search || '%'
			or coalesce(ranked.email, '') ilike '%' || safe_search || '%'
		)
	order by ranked.joined_at desc, ranked.id desc
	limit safe_limit
	offset safe_offset;
end;
$$;

revoke all on function public.list_users_for_admin(integer, integer, text, text) from public;
grant execute on function public.list_users_for_admin(integer, integer, text, text) to authenticated;