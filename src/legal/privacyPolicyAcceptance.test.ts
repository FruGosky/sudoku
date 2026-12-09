import { PRIVACY_POLICY_VERSION } from '@/constants/privacyPolicyVersion';
import { hasAcceptedCurrentPrivacyPolicy } from '@/legal/privacyPolicyAcceptance';
import { describe, expect, it } from 'vitest';

describe('hasAcceptedCurrentPrivacyPolicy', () => {
	it('requires exact policy version match', () => {
		expect(
			hasAcceptedCurrentPrivacyPolicy({
				privacy_policy_accepted_version: PRIVACY_POLICY_VERSION,
			}),
		).toBe(true);
		expect(
			hasAcceptedCurrentPrivacyPolicy({
				privacy_policy_accepted_version: '0.0.1',
			}),
		).toBe(false);
		expect(hasAcceptedCurrentPrivacyPolicy(null)).toBe(false);
		expect(
			hasAcceptedCurrentPrivacyPolicy({
				privacy_policy_accepted_version: null,
			}),
		).toBe(false);
	});
});