import { privacyPolicyUrl } from '@/constants/legalUrls';
import { PRIVACY_POLICY_VERSION } from '@/constants/privacyPolicyVersion';
import { openExternalUrl } from '@/platform/openExternalUrl';
import { Anchor, List, Table, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';

function ExternalLink({
	href,
	children,
}: {
	href: string;
	children: ReactNode;
}) {
	return (
		<Anchor
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			onClick={(e) => {
				e.preventDefault();
				void openExternalUrl(href);
			}}
		>
			{children}
		</Anchor>
	);
}

/** In-app copy of `public/privacy/index.html` body (keep in sync on material changes). */
export function PrivacyPolicyDocument() {
	return (
		<div className="privacy-policy-document">
			<Text size="sm" c="dimmed" className="privacy-policy-document__meta">
				App: <strong>Sudoku</strong> (Classic &amp; Killer Sudoku)
				<br />
				Android package: <code>com.frugosky.sudoku</code>
				<br />
				Data controller: <strong>FruGosky</strong> (app developer)
				<br />
				Policy version: <strong>{PRIVACY_POLICY_VERSION}</strong>
				<br />
				Full policy URL:{' '}
				<ExternalLink href={privacyPolicyUrl()}>{privacyPolicyUrl()}</ExternalLink>
			</Text>

			<Text size="sm">
				This policy describes what data we process when you use Sudoku (web app,
				installable PWA, and Android app), how we use it, and who may receive it.
				You can play without an account — in that case most data stays on your
				device. An online account is <strong>optional</strong> and powers features
				such as the global leaderboard and synced match history.
			</Text>

			<Title order={4} mt="md">
				1. Data we collect
			</Title>
			<Title order={5} mt="sm">
				1.1. On your device (without signing in)
			</Title>
			<Text size="sm">
				When you play as a guest, the app stores data locally in{' '}
				<strong>localStorage</strong> (browser) or app storage (Android),
				including:
			</Text>
			<List size="sm" mt="xs">
				<List.Item>chosen player name (optional, for display in the game);</List.Item>
				<List.Item>in-progress game save (grid, notes, timer, lives);</List.Item>
				<List.Item>local match history and best scores;</List.Item>
				<List.Item>settings: light/dark theme, sound on/off;</List.Item>
				<List.Item>
					whether you already completed a given daily puzzle (so the score is not
					counted twice).
				</List.Item>
			</List>
			<Text size="sm" mt="xs">
				This data is <strong>not sent to our servers</strong> until you sign in
				and use cloud sync.
			</Text>

			<Title order={5} mt="md">
				1.2. When you sign in (optional account)
			</Title>
			<Text size="sm">If you use Google or email/password sign-in, we process:</Text>
			<List size="sm" mt="xs">
				<List.Item>
					account identifier (<code>UUID</code>), email address, and session data
					(provided via our authentication provider);
				</List.Item>
				<List.Item>
					display name you choose (up to 20 characters), visible on leaderboards and
					profiles;
				</List.Item>
				<List.Item>
					profile photo — from your Google account or an image you upload (JPEG,
					PNG, or WebP), stored in the cloud;
				</List.Item>
				<List.Item>
					global leaderboard entries (game mode, difficulty, score, time, date);
				</List.Item>
				<List.Item>
					match history: outcome, time, difficulty, optional puzzle snapshot for
					replay — some history may be <strong>publicly readable</strong> on your
					profile;
				</List.Item>
				<List.Item>daily puzzle scores linked to your account.</List.Item>
			</List>

			<Title order={5} mt="md">
				1.3. What we do not collect
			</Title>
			<List size="sm" mt="xs">
				<List.Item>
					no in-app chat, voice messaging, or file sharing between users;
				</List.Item>
				<List.Item>
					no GPS location, microphone, or camera access (except picking a gallery
					image for your avatar on Android);
				</List.Item>
				<List.Item>no proprietary analytics or advertising trackers in the app code.</List.Item>
			</List>

			<Title order={4} mt="md">
				2. How we use data
			</Title>
			<Table.ScrollContainer minWidth={280} mt="xs">
				<Table striped withTableBorder className="privacy-policy-document__table">
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Purpose</Table.Th>
							<Table.Th>Data</Table.Th>
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						<Table.Tr>
							<Table.Td>Offline play and resume</Table.Td>
							<Table.Td>Local device storage</Table.Td>
						</Table.Tr>
						<Table.Tr>
							<Table.Td>Sign-in and session</Table.Td>
							<Table.Td>Email, session token, account ID</Table.Td>
						</Table.Tr>
						<Table.Tr>
							<Table.Td>Global leaderboard and public profile</Table.Td>
							<Table.Td>Name, avatar, scores, history (as exposed in the app)</Table.Td>
						</Table.Tr>
						<Table.Tr>
							<Table.Td>
								Daily puzzle and fair play (one scored attempt per day)
							</Table.Td>
							<Table.Td>Daily puzzle ID, score</Table.Td>
						</Table.Tr>
						<Table.Tr>
							<Table.Td>Security and moderation (admins)</Table.Td>
							<Table.Td>Publicly visible profile content</Table.Td>
						</Table.Tr>
						<Table.Tr>
							<Table.Td>Support and privacy rights requests</Table.Td>
							<Table.Td>Contact details you provide</Table.Td>
						</Table.Tr>
					</Table.Tbody>
				</Table>
			</Table.ScrollContainer>

			<Title order={4} mt="md">
				3. Legal bases (EEA/UK GDPR)
			</Title>
			<Text size="sm">
				Where GDPR applies, we rely on: <strong>contract</strong> (providing
				account and cloud features), <strong>consent</strong> (sign-in, optional
				custom avatar), <strong>legitimate interests</strong> (abuse prevention,
				operating the leaderboard when you choose to participate), and{' '}
				<strong>legal obligation</strong> where required.
			</Text>

			<Title order={4} mt="md">
				4. Sharing with third parties
			</Title>
			<Text size="sm">
				We do not sell your personal data. We use these service{' '}
				<strong>processors</strong>:
			</Text>
			<List size="sm" mt="xs">
				<List.Item>
					<strong>Supabase, Inc.</strong> — authentication, database (Postgres),
					and file storage (avatars).{' '}
					<ExternalLink href="https://supabase.com/privacy">
						supabase.com/privacy
					</ExternalLink>
				</List.Item>
				<List.Item>
					<strong>Google LLC</strong> — if you choose “Continue with Google”:
					OAuth sign-in and optionally your Google name/photo.{' '}
					<ExternalLink href="https://policies.google.com/privacy">
						policies.google.com/privacy
					</ExternalLink>
				</List.Item>
				<List.Item>
					<strong>GitHub Pages (Microsoft)</strong> — hosts the public game site
					and this policy (does not receive gameplay data from the app).
				</List.Item>
			</List>
			<Text size="sm" mt="xs">
				Other players may <strong>see</strong> (not receive via messaging) your
				display name, avatar, and published scores/history on leaderboards and
				profile pages.
			</Text>

			<Title order={4} mt="md">
				5. International transfers
			</Title>
			<Text size="sm">
				Processors (e.g. Supabase, Google) may process data in the US or other
				countries. They use safeguards such as standard contractual clauses
				described in their policies.
			</Text>

			<Title order={4} mt="md">
				6. Retention
			</Title>
			<List size="sm" mt="xs">
				<List.Item>
					Local data — until you clear app/browser storage or uninstall the app.
				</List.Item>
				<List.Item>
					Cloud account data — until you request deletion, or longer if required by
					law.
				</List.Item>
				<List.Item>Session tokens — while your account is active or until sign-out.</List.Item>
			</List>

			<Title order={4} mt="md">
				7. Your rights
			</Title>
			<Text size="sm">
				Depending on where you live, you may have rights to access, rectify,
				delete, restrict, port, or object to processing, and to withdraw consent.
				You may lodge a complaint with a supervisory authority (e.g. your local
				data protection office).
			</Text>
			<Text size="sm" mt="xs">
				To delete your online account and cloud data, see{' '}
				<strong>Account and data deletion</strong> below.
			</Text>

			<Title order={4} mt="md" id="account-deletion">
				Account and data deletion
			</Title>
			<Text size="sm">
				This section applies to <strong>Sudoku</strong> by <strong>FruGosky</strong>{' '}
				(Android package <code>com.frugosky.sudoku</code>, web/PWA at{' '}
				<ExternalLink href="https://frugosky.github.io/sudoku/">
					frugosky.github.io/sudoku
				</ExternalLink>
				). It describes how to request deletion of an account created through the app
				(Google or email sign-in) and what happens to your data.
			</Text>
			<Text size="sm" fw={600} mt="sm">
				How to request account deletion
			</Text>
			<List size="sm" type="ordered" mt="xs">
				<List.Item>
					(Optional) Sign out in the app: menu (profile icon) → <strong>Sign out</strong>.
				</List.Item>
				<List.Item>
					Open{' '}
					<ExternalLink href="https://github.com/FruGosky/sudoku/issues/new?title=Delete%20my%20account&amp;labels=Privacy">
						GitHub Issues — new request
					</ExternalLink>{' '}
					or an existing issue at{' '}
					<ExternalLink href="https://github.com/FruGosky/sudoku/issues">
						github.com/FruGosky/sudoku/issues
					</ExternalLink>
					.
				</List.Item>
				<List.Item>
					Use a title such as <strong>Delete my account</strong>. Include the email
					address tied to your Sudoku account.
				</List.Item>
				<List.Item>
					We process verified requests within <strong>30 days</strong>.
				</List.Item>
			</List>

			<Title order={4} mt="md">
				8. User-generated content
			</Title>
			<Text size="sm">
				You may set a display name and profile photo visible to other players. Do
				not post illegal, abusive, or infringing content. Admins may edit or remove
				profiles that violate the rules.
			</Text>

			<Title order={4} mt="md">
				9. Children
			</Title>
			<Text size="sm">
				The app is not directed at children under 13 (or the digital consent age
				in your country). We do not knowingly collect data from children.
			</Text>

			<Title order={4} mt="md">
				10. Security
			</Title>
			<Text size="sm">
				We use HTTPS, a reputable authentication provider, and database access rules
				(Row Level Security).
			</Text>

			<Title order={4} mt="md">
				11. Cookies and similar technologies
			</Title>
			<Text size="sm">
				The app mainly uses <strong>localStorage</strong> and a{' '}
				<strong>service worker</strong> (PWA cache). Sign-in may use session
				mechanisms from our auth provider (Supabase). We do not use advertising
				cookies.
			</Text>

			<Title order={4} mt="md">
				12. Changes
			</Title>
			<Text size="sm">
				We may update this policy. The new version will be posted at the public URL
				with an updated <strong>policy version</strong> number. For material changes
				we may ask you to accept the updated policy in the app when you are signed
				in.
			</Text>

			<Title order={4} mt="md">
				13. Contact
			</Title>
			<Text size="sm">
				Privacy questions:{' '}
				<ExternalLink href="https://github.com/FruGosky/sudoku/issues">
					github.com/FruGosky/sudoku/issues
				</ExternalLink>{' '}
				(subject: “Privacy”).
			</Text>
		</div>
	);
}