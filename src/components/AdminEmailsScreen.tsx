import {
	addAppAdminEmail,
	fetchAppAdminEmails,
	removeAppAdminEmail,
} from '@/cloud/appAdminEmails';
import { useAuth } from '@/cloud/auth/useAuth';
import {
	ActionIcon,
	Button,
	Group,
	Paper,
	Stack,
	Text,
	TextInput,
} from '@mantine/core';
import { useCallback, useEffect, useState } from 'react';

function TrashIcon() {
	return (
		<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
			<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
		</svg>
	);
}

export function AdminEmailsScreen() {
	const { user } = useAuth();
	const [emails, setEmails] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [draft, setDraft] = useState('');
	const [addError, setAddError] = useState<string | null>(null);
	const [addBusy, setAddBusy] = useState(false);
	const [removeBusyEmail, setRemoveBusyEmail] = useState<string | null>(null);

	const reload = useCallback(async () => {
		setLoading(true);
		setLoadError(null);
		const result = await fetchAppAdminEmails();
		setLoading(false);
		if (!result.ok) {
			setLoadError(result.error);
			setEmails([]);
			return;
		}
		setEmails(result.emails);
	}, []);

	useEffect(() => {
		void reload();
	}, [reload]);

	async function onAdd(): Promise<void> {
		if (addBusy) return;
		setAddBusy(true);
		setAddError(null);
		const result = await addAppAdminEmail(draft);
		setAddBusy(false);
		if (!result.ok) {
			setAddError(result.error);
			return;
		}
		setDraft('');
		await reload();
	}

	async function onRemove(email: string): Promise<void> {
		if (removeBusyEmail) return;
		setRemoveBusyEmail(email);
		const result = await removeAppAdminEmail(email);
		setRemoveBusyEmail(null);
		if (!result.ok) {
			setLoadError(result.error);
			return;
		}
		await reload();
	}

	const myEmail = user?.email?.trim().toLowerCase() ?? null;

	return (
		<Stack gap="lg" className="admin-emails-screen">
			<Paper withBorder radius="lg" p="md">
				<Stack gap="sm">
					<Text size="sm" c="dimmed">
						Admins can edit any profile and manage this list. The first admin
						must still be added once in Supabase SQL; after that you can use
						this page.
					</Text>
					<Group align="flex-end" wrap="nowrap" gap="sm">
						<TextInput
							label="Add admin"
							placeholder="email@example.com"
							value={draft}
							style={{ flex: 1 }}
							error={addError}
							disabled={addBusy}
							onChange={(e) => {
								setDraft(e.currentTarget.value);
								setAddError(null);
							}}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									void onAdd();
								}
							}}
						/>
						<Button loading={addBusy} onClick={() => void onAdd()}>
							Add
						</Button>
					</Group>
				</Stack>
			</Paper>

			<Stack gap="xs">
				<Text size="sm" fw={600}>
					Current admins
				</Text>
				{loading ? (
					<Text size="sm" c="dimmed">
						Loading…
					</Text>
				) : loadError ? (
					<Text size="sm" c="red">
						{loadError}
					</Text>
				) : emails.length === 0 ? (
					<Text size="sm" c="dimmed">
						No admins in the database yet.
					</Text>
				) : (
					<Stack gap="xs">
						{emails.map((email) => (
							<Paper key={email} withBorder radius="md" p="sm">
								<Group justify="space-between" wrap="nowrap">
									<Text size="sm" fw={email === myEmail ? 600 : 400}>
										{email}
										{email === myEmail ? (
											<Text span size="xs" c="dimmed" fw={500}>
												{' '}
												(you)
											</Text>
										) : null}
									</Text>
									<ActionIcon
										variant="subtle"
										color="red"
										aria-label={`Remove ${email}`}
										disabled={
											removeBusyEmail !== null ||
											(emails.length === 1 && email === myEmail)
										}
										loading={removeBusyEmail === email}
										onClick={() => void onRemove(email)}
									>
										<TrashIcon />
									</ActionIcon>
								</Group>
							</Paper>
						))}
					</Stack>
				)}
			</Stack>
		</Stack>
	);
}