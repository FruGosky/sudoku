-- One scored daily win per user per daily_id; replays do not update the board.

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
	already_scored boolean := false;
	new_dailies_played integer;
	result_row public.daily_scores%rowtype;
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
		already_scored := true;
		new_dailies_played := (
			select dailies_played from public.profiles where id = uid
		);
		result_row := existing;
		improved := false;
		counted_daily := false;
	end if;

	return jsonb_build_object(
		'improved', improved,
		'counted_daily', counted_daily,
		'already_scored', already_scored,
		'dailies_played', new_dailies_played,
		'previous_best', null,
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