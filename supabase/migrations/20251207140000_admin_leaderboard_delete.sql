-- Admins can delete suspicious leaderboard rows (cheating / bad data).

grant delete on table public.leaderboard_entries to authenticated;

create policy leaderboard_delete_admin
	on public.leaderboard_entries
	for delete
	to authenticated
	using (public.is_app_admin());