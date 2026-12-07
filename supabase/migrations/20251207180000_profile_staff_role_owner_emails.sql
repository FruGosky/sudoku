-- Owner badge: honor app_owner_emails (not only app_admin_emails.is_owner).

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
			from auth.users u
			where u.id = p_user_id
				and (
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
				)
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