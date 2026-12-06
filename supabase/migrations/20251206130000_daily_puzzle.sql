-- Daily puzzle scores (one row per user per daily period) + lifetime dailies played on profiles.

alter table public.profiles
	add column if not exists dailies_played integer not null default 0
	check (dailies_played >= 0);

create table if not exists public.daily_scores (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles (id) on delete cascade,
	daily_id text not null check (char_length(daily_id) = 10),
	game_variant public.game_variant not null,
	difficulty public.difficulty_level not null,
	final_score integer not null check (final_score >= 0 and final_score <= 100000000),
	base_score integer not null check (base_score >= 0 and base_score <= 100000000),
	time_mult double precision not null check (time_mult >= 0 and time_mult <= 10),
	time_fine_bonus integer not null,
	solved_count integer not null check (solved_count >= 0 and solved_count <= 81),
	elapsed_ms bigint not null check (elapsed_ms >= 0 and elapsed_ms <= 864000000),
	achieved_at timestamptz not null,
	unique (user_id, daily_id)
);

create index if not exists daily_scores_daily_leaderboard_idx
	on public.daily_scores (daily_id, final_score desc, elapsed_ms asc);

create index if not exists profiles_dailies_played_desc_idx
	on public.profiles (dailies_played desc, updated_at asc);

alter table public.daily_scores enable row level security;

create policy daily_scores_select_public
	on public.daily_scores
	for select
	to anon, authenticated
	using (true);

create policy daily_scores_insert_own
	on public.daily_scores
	for insert
	to authenticated
	with check (auth.uid() = user_id);

create policy daily_scores_update_own
	on public.daily_scores
	for update
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

create or replace function public.upsert_daily_score(
	p_daily_id text,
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
	existing public.daily_scores%rowtype;
	improved boolean := false;
	counted_daily boolean := false;
	new_dailies_played integer;
	result_row public.daily_scores%rowtype;
	prev jsonb := null;
begin
	if uid is null then
		raise exception 'Not authenticated';
	end if;

	select * into existing
	from public.daily_scores
	where user_id = uid and daily_id = p_daily_id
	for update;

	if not found then
		insert into public.daily_scores (
			user_id,
			daily_id,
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
			p_daily_id,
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

		update public.profiles
		set dailies_played = dailies_played + 1,
			updated_at = now()
		where id = uid
		returning dailies_played into new_dailies_played;

		improved := true;
		counted_daily := true;
	else
		new_dailies_played := (
			select dailies_played from public.profiles where id = uid
		);
		if p_final_score > existing.final_score
			or (p_final_score = existing.final_score and p_elapsed_ms < existing.elapsed_ms) then
			update public.daily_scores
			set
				game_variant = p_game_variant,
				difficulty = p_difficulty,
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
		'counted_daily', counted_daily,
		'dailies_played', new_dailies_played,
		'previous_best', prev,
		'entry', jsonb_build_object(
			'user_id', result_row.user_id,
			'daily_id', result_row.daily_id,
			'game_variant', result_row.game_variant,
			'difficulty', result_row.difficulty,
			'final_score', result_row.final_score,
			'elapsed_ms', result_row.elapsed_ms,
			'achieved_at', result_row.achieved_at
		)
	);
end;
$$;

grant execute on function public.upsert_daily_score(
	text,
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

grant select on public.daily_scores to anon, authenticated;
grant insert, update on public.daily_scores to authenticated;