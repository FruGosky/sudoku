declare const __PRIVACY_POLICY_VERSION__: string;

/** From `package.json` `privacyPolicyVersion` at build time — bump only when the policy document changes. */
export const PRIVACY_POLICY_VERSION = __PRIVACY_POLICY_VERSION__;