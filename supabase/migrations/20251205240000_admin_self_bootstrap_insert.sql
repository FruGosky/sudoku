-- Lets the first signed-in user seed app_admin_emails when the table is empty.
-- Permanent admins already in the table use normal admin insert policies.

create policy app_admin_emails_insert_bootstrap_self
	on public.app_admin_emails
	for insert
	to authenticated
	with check (
		lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
		and not exists (select 1 from public.app_admin_emails)
	);