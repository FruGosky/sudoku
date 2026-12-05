-- Public read of match history (same visibility model as leaderboard_entries).

grant select on public.match_history to anon;

create policy match_history_select_all
	on public.match_history
	for select
	to anon, authenticated
	using (true);