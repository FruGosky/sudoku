-- Sudoku: profiles, global leaderboard, match history (Supabase Auth + RLS)

create type public.game_variant as enum ('classic', 'killer');
create type public.difficulty_level as enum ('easy', 'medium', 'hard', 'extreme');

create table public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	display_name text not null check (char_length(display_name) between 1 and 20),
	updated_at timestamptz not null default now()
);

create table public.leaderboard_entries (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles (id) on delete cascade,
	game_variant public.game_variant not null,
	difficulty public.difficulty_level not null,
	final_score integer not null check (final_score >= 0 and final_score <= 100000000),
	base_score integer not null check (base_score >= 0 and base_score <= 100000000),
	time_mult double precision not null check (time_mult >= 0 and time_mult <= 10),
	time_fine_bonus integer not null,
	solved_count integer not null check (solved_count >= 0 and solved_count <= 81),
	elapsed_ms bigint not null check (elapsed_ms >= 0 and elapsed_ms <= 864000000),
	achieved_at timestamptz not null,
	unique (user_id, game_variant, difficulty)
);

create index leaderboard_entries_board_idx
	on public.leaderboard_entries (game_variant, difficulty, final_score desc, elapsed_ms asc);

create table public.match_history (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles (id) on delete cascade,
	client_id text,
	player_name text,
	game_variant public.game_variant not null,
	difficulty public.difficulty_level not null,
	outcome text not null check (outcome in ('won', 'lost')),
	elapsed_ms bigint not null check (elapsed_ms >= 0 and elapsed_ms <= 864000000),
	solved_count integer not null check (solved_count >= 0 and solved_count <= 81),
	score jsonb,
	finished_at timestamptz not null
);

create unique index match_history_user_client_id_idx
	on public.match_history (user_id, client_id)
	where client_id is not null;

create index match_history_user_finished_idx
	on public.match_history (user_id, finished_at desc);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
	raw_name text;
	fallback text;
begin
	raw_name := coalesce(
		nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
		nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
		''
	);
	if raw_name <> '' and char_length(raw_name) <= 20 then
		fallback := raw_name;
	else
		fallback := left(split_part(coalesce(new.email, 'player'), '@', 1), 20);
	end if;
	if fallback = '' then
		fallback := 'Player';
	end if;

	insert into public.profiles (id, display_name)
	values (new.id, fallback);
	return new;
end;
$$;

create trigger on_auth_user_created
	after insert on auth.users
	for each row
	execute function public.handle_new_user();

create or replace function public.upsert_leaderboard_entry(
	p_game_variant public.game_variant,
	p_difficulty public.difficulty_level,
	p_final_score integer,
	p_base_score integer,
	p_time_mult double precision,
	p_time_fine_bonus integer,
	p_solved_count integer,
	p_elapsed_ms bigint,
	p_achieved_at timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
	uid uuid := auth.uid();
	existing public.leaderboard_entries%rowtype;
	improved boolean := false;
	result_row public.leaderboard_entries%rowtype;
	prev jsonb := null;
begin
	if uid is null then
		raise exception 'Not authenticated';
	end if;

	select * into existing
	from public.leaderboard_entries
	where user_id = uid
		and game_variant = p_game_variant
		and difficulty = p_difficulty
	for update;

	if not found then
		insert into public.leaderboard_entries (
			user_id,
			game_variant,
			difficulty,
			final_score,
			base_score,
			time_mult,
			time_fine_bonus,
			solved_count,
			elapsed_ms,
			achieved_at
		)
		values (
			uid,
			p_game_variant,
			p_difficulty,
			p_final_score,
			p_base_score,
			p_time_mult,
			p_time_fine_bonus,
			p_solved_count,
			p_elapsed_ms,
			p_achieved_at
		)
		returning * into result_row;
		improved := true;
	else
		if p_final_score > existing.final_score
			or (p_final_score = existing.final_score and p_elapsed_ms < existing.elapsed_ms) then
			update public.leaderboard_entries
			set
				final_score = p_final_score,
				base_score = p_base_score,
				time_mult = p_time_mult,
				time_fine_bonus = p_time_fine_bonus,
				solved_count = p_solved_count,
				elapsed_ms = p_elapsed_ms,
				achieved_at = p_achieved_at
			where id = existing.id
			returning * into result_row;
			improved := true;
			prev := jsonb_build_object(
				'final_score', existing.final_score,
				'elapsed_ms', existing.elapsed_ms
			);
		else
			result_row := existing;
			improved := false;
			prev := jsonb_build_object(
				'final_score', existing.final_score,
				'elapsed_ms', existing.elapsed_ms
			);
		end if;
	end if;

	return jsonb_build_object(
		'improved', improved,
		'entry', jsonb_build_object(
			'user_id', result_row.user_id,
			'game_variant', result_row.game_variant,
			'difficulty', result_row.difficulty,
			'final_score', result_row.final_score,
			'base_score', result_row.base_score,
			'time_mult', result_row.time_mult,
			'time_fine_bonus', result_row.time_fine_bonus,
			'solved_count', result_row.solved_count,
			'elapsed_ms', result_row.elapsed_ms,
			'achieved_at', result_row.achieved_at
		),
		'previous_best', prev
	);
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.leaderboard_entries to anon, authenticated;
grant select, insert, update on public.leaderboard_entries to authenticated;
grant select, insert on public.match_history to authenticated;

alter table public.profiles enable row level security;
alter table public.leaderboard_entries enable row level security;
alter table public.match_history enable row level security;

create policy profiles_select_public
	on public.profiles
	for select
	to anon, authenticated
	using (true);

create policy profiles_update_own
	on public.profiles
	for update
	to authenticated
	using (auth.uid() = id)
	with check (auth.uid() = id);

create policy leaderboard_select_all
	on public.leaderboard_entries
	for select
	to anon, authenticated
	using (true);

create policy leaderboard_insert_own
	on public.leaderboard_entries
	for insert
	to authenticated
	with check (auth.uid() = user_id);

create policy leaderboard_update_own
	on public.leaderboard_entries
	for update
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

create policy match_history_select_own
	on public.match_history
	for select
	to authenticated
	using (auth.uid() = user_id);

create policy match_history_insert_own
	on public.match_history
	for insert
	to authenticated
	with check (auth.uid() = user_id);

grant execute on function public.upsert_leaderboard_entry(
	public.game_variant,
	public.difficulty_level,
	integer,
	integer,
	double precision,
	integer,
	integer,
	bigint,
	timestamptz
) to authenticated;