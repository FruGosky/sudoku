-- Lets emails in app_admin_emails update any profile + avatar object (match VITE_ADMIN_EMAILS in the app).

create table public.app_admin_emails (
	email text primary key,
	constraint app_admin_emails_lowercase check (email = lower(trim(email)))
);

alter table public.app_admin_emails enable row level security;

revoke all on table public.app_admin_emails from anon, authenticated;

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
	select exists (
		select 1
		from public.app_admin_emails
		where email = lower(coalesce(auth.jwt() ->> 'email', ''))
	);
$$;

revoke all on function public.is_app_admin() from public;
grant execute on function public.is_app_admin() to authenticated;

create policy profiles_update_admin
	on public.profiles
	for update
	to authenticated
	using (public.is_app_admin())
	with check (public.is_app_admin());

create policy "Admins upload avatars"
	on storage.objects
	for insert
	to authenticated
	with check (bucket_id = 'avatars' and public.is_app_admin());

create policy "Admins update avatars"
	on storage.objects
	for update
	to authenticated
	using (bucket_id = 'avatars' and public.is_app_admin())
	with check (bucket_id = 'avatars' and public.is_app_admin());

create policy "Admins delete avatars"
	on storage.objects
	for delete
	to authenticated
	using (bucket_id = 'avatars' and public.is_app_admin());