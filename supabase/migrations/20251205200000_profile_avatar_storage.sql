-- Custom profile avatars (Supabase Storage + profiles.avatar_path)

alter table public.profiles
	add column if not exists avatar_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'avatars',
	'avatars',
	true,
	262144,
	array['image/jpeg', 'image/webp', 'image/png']
)
on conflict (id) do update
set
	public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

create policy "Avatar objects are public"
	on storage.objects
	for select
	to anon, authenticated
	using (bucket_id = 'avatars');

create policy "Users upload own avatar"
	on storage.objects
	for insert
	to authenticated
	with check (
		bucket_id = 'avatars'
		and (storage.foldername(name))[1] = auth.uid()::text
	);

create policy "Users update own avatar"
	on storage.objects
	for update
	to authenticated
	using (
		bucket_id = 'avatars'
		and (storage.foldername(name))[1] = auth.uid()::text
	);

create policy "Users delete own avatar"
	on storage.objects
	for delete
	to authenticated
	using (
		bucket_id = 'avatars'
		and (storage.foldername(name))[1] = auth.uid()::text
	);