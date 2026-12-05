import { useAdminAccess } from '@/admin/adminAccess';
import { isPermanentAdminEmail } from '@/admin/adminEmails';
import {
	addAppAdminEmail,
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
import { useState } from 'react';

function TrashIcon() {
	return (
		<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
			<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
		</svg>
	);
}

function EmailRow({
	email,
	myEmail,
	subtitle,
	canRemove,
	removeBusy,
	onRemove,
}: {
	email: string;
	myEmail: string | null;
	subtitle?: string;
	canRemove: boolean;
	removeBusy: boolean;
	onRemove?: () => void;
}) {
	return (
		<Paper withBorder radius="md" p="sm">
			<Group justify="space-between" wrap="nowrap">
				<Stack gap={0}>
					<Text size="sm" fw={email === myEmail ? 600 : 400}>
						{email}
						{email === myEmail ? (
							<Text span size="xs" c="dimmed" fw={500}>
								{' '}
								(you)
							</Text>
						) : null}
					</Text>
					{subtitle ? (
						<Text size="xs" c="dimmed">
							{subtitle}
						</Text>
					) : null}
				</Stack>
				{canRemove && onRemove ? (
					<ActionIcon
						variant="subtle"
						color="red"
						aria-label={`Remove ${email}`}
						disabled={removeBusy}
						loading={removeBusy}
						onClick={onRemove}
					>
						<TrashIcon />
					</ActionIcon>
				) : null}
			</Group>
		</Paper>
	);
}

export function AdminEmailsScreen() {
	const { user } = useAuth();
	const {
		permanentEmails,
		dbOnlyEmails,
		dbLoaded,
		refreshDbAdmins,
	} = useAdminAccess();
	const [loadError, setLoadError] = useState<string | null>(null);
	const [draft, setDraft] = useState('');
	const [addError, setAddError] = useState<string | null>(null);
	const [addBusy, setAddBusy] = useState(false);
	const [removeBusyEmail, setRemoveBusyEmail] = useState<string | null>(null);

	const myEmail = user?.email?.trim().toLowerCase() ?? null;

	async function onAdd(): Promise<void> {
		if (addBusy) return;
		const normalized = draft.trim().toLowerCase();
		if (isPermanentAdminEmail(normalized)) {
			setAddError('That email is already a permanent admin (app config).');
			return;
		}
		setAddBusy(true);
		setAddError(null);
		const result = await addAppAdminEmail(draft);
		setAddBusy(false);
		if (!result.ok) {
			setAddError(result.error);
			return;
		}
		setDraft('');
		setLoadError(null);
		await refreshDbAdmins();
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
		setLoadError(null);
		await refreshDbAdmins();
	}

	return (
		<Stack gap="lg" className="admin-emails-screen">
			<Paper withBorder radius="lg" p="md">
				<Stack gap="sm">
					<Text size="sm" c="dimmed">
						Permanent admins come from <code>VITE_ADMIN_EMAILS</code> (local +
						GitHub build). Add extra admins below — they are stored only in
						Supabase.
					</Text>
					<Group align="flex-end" wrap="nowrap" gap="sm">
						<TextInput
							label="Add Supabase admin"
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
					Permanent admins
				</Text>
				{permanentEmails.length === 0 ? (
					<Text size="sm" c="dimmed">
						None in <code>VITE_ADMIN_EMAILS</code>.
					</Text>
				) : (
					<Stack gap="xs">
						{permanentEmails.map((email) => (
							<EmailRow
								key={`p-${email}`}
								email={email}
								myEmail={myEmail}
								subtitle="App config — change env + redeploy to edit"
								canRemove={false}
								removeBusy={false}
							/>
						))}
					</Stack>
				)}
			</Stack>

			<Stack gap="xs">
				<Text size="sm" fw={600}>
					Supabase admins
				</Text>
				{!dbLoaded ? (
					<Text size="sm" c="dimmed">
						Loading…
					</Text>
				) : loadError ? (
					<Text size="sm" c="red">
						{loadError}
					</Text>
				) : dbOnlyEmails.length === 0 ? (
					<Text size="sm" c="dimmed">
						No extra admins in the database.
					</Text>
				) : (
					<Stack gap="xs">
						{dbOnlyEmails.map((email) => (
							<EmailRow
								key={`d-${email}`}
								email={email}
								myEmail={myEmail}
								canRemove
								removeBusy={removeBusyEmail === email}
								onRemove={() => void onRemove(email)}
							/>
						))}
					</Stack>
				)}
			</Stack>
		</Stack>
	);
}