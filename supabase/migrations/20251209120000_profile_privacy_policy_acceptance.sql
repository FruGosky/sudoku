-- Privacy policy acceptance (`package.json` `privacyPolicyVersion` at accept time).

alter table public.profiles
	add column privacy_policy_accepted_version text,
	add column privacy_policy_accepted_at timestamptz;