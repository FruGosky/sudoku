import { PRIVACY_POLICY_VERSION } from '@/constants/privacyPolicyVersion';
import type { ProfileRow } from '@/cloud/profiles';

/** Stored acceptance must match `package.json` `privacyPolicyVersion`. */
export function hasAcceptedCurrentPrivacyPolicy(
	profile: Pick<ProfileRow, 'privacy_policy_accepted_version'> | null,
): boolean {
	return profile?.privacy_policy_accepted_version === PRIVACY_POLICY_VERSION;
}