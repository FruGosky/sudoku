-- Admin-only directory of registered users (email from auth.users).

create or replace function public.list_users_for_admin()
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
	is_db_admin boolean
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
	if not public.is_app_admin() then
		return;
	end if;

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
			) as is_db_admin
		from public.profiles p
		inner join auth.users u on u.id = p.id
	) ranked
	order by ranked.joined_at desc, ranked.id desc;
end;
$$;

revoke all on function public.list_users_for_admin() from public;
grant execute on function public.list_users_for_admin() to authenticated;