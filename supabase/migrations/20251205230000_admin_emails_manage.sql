-- Admins can list / add / remove rows in app_admin_emails (after at least one seed row via SQL).

grant select, insert, delete on table public.app_admin_emails to authenticated;

create policy app_admin_emails_select_admin
	on public.app_admin_emails
	for select
	to authenticated
	using (public.is_app_admin());

create policy app_admin_emails_insert_admin
	on public.app_admin_emails
	for insert
	to authenticated
	with check (public.is_app_admin());

create policy app_admin_emails_delete_admin
	on public.app_admin_emails
	for delete
	to authenticated
	using (public.is_app_admin());