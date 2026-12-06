-- Store starting grid + killer cages so matches can be replayed and shared via /replay/<id>.

alter table public.match_history
	add column if not exists puzzle_snapshot jsonb;

create index if not exists match_history_id_snapshot_idx
	on public.match_history (id)
	where puzzle_snapshot is not null;