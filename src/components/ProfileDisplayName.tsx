import { IconPencil } from '@icons/UiIcons';
import {
	isDisplayNameUnchanged,
	saveDisplayName,
} from '@/player/saveDisplayName';
import {
	normalizePlayerName,
	PLAYER_NAME_MAX_LENGTH,
} from '@/player/playerName';
import type { AdminUserRole } from '@/admin/adminUserRole';
import { ProfileStaffRoleBadge } from '@components/ProfileStaffRoleBadge';
import { useAuth } from '@/cloud/auth/useAuth';
import {
	ActionIcon,
	Group,
	Text,
	TextInput,
} from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

type Props = {
	displayName: string;
	/** Canonical saved value used to skip no-op saves. */
	savedName: string | null;
	showYouLabel?: boolean;
	/** Save to another user's profile (admin). */
	subjectUserId?: string;
	onSaved?: () => void;
	staffRole?: AdminUserRole | null;
};

export function ProfileDisplayName({
	displayName,
	savedName,
	showYouLabel = true,
	subjectUserId,
	onSaved,
	staffRole = null,
}: Props) {
	const badgeRole =
		staffRole === 'owner' || staffRole === 'admin' ? staffRole : null;
	const { user } = useAuth();
	const [editing, setEditing] = useState(false);
	const [draft, setDraft] = useState(displayName);
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!editing) setDraft(displayName);
	}, [displayName, editing]);

	useEffect(() => {
		if (editing) inputRef.current?.focus();
	}, [editing]);

	function cancelEdit(): void {
		setEditing(false);
		setDraft(displayName);
		setError(null);
	}

	async function commitEdit(): Promise<void> {
		if (saving) return;
		const baseline = savedName ?? displayName;
		if (isDisplayNameUnchanged(draft, baseline)) {
			cancelEdit();
			return;
		}
		setSaving(true);
		const result = await saveDisplayName(draft, {
			signedIn: user !== null,
			subjectUserId,
		});
		setSaving(false);
		if (!result.ok) {
			setError(result.error);
			return;
		}
		setEditing(false);
		setError(null);
		onSaved?.();
	}

	return (
		<Group gap="xs" wrap="nowrap" align="center" className="profile-screen__name-row">
			{editing ? (
				<TextInput
					ref={inputRef}
					className="profile-screen__name-input"
					value={draft}
					disabled={saving}
					maxLength={PLAYER_NAME_MAX_LENGTH}
					error={error}
					onChange={(e) => {
						setDraft(e.currentTarget.value);
						setError(null);
					}}
					onBlur={() => {
						void commitEdit();
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter') {
							e.preventDefault();
							void commitEdit();
						}
						if (e.key === 'Escape') {
							e.preventDefault();
							cancelEdit();
						}
					}}
					aria-label={user ? 'Username' : 'Player name'}
				/>
			) : (
				<>
					<Group
						gap={6}
						wrap="nowrap"
						align="center"
						className="profile-screen__name-with-badge"
					>
						{badgeRole ? <ProfileStaffRoleBadge role={badgeRole} /> : null}
						<Text
							fw={700}
							size="xl"
							lineClamp={2}
							className="profile-screen__name"
						>
							{displayName}
							{showYouLabel ? (
								<Text span size="sm" c="dimmed" fw={500}>
									{' '}
									(you)
								</Text>
							) : null}
						</Text>
					</Group>
					<ActionIcon
						variant="subtle"
						size="md"
						aria-label="Edit name"
						className="profile-screen__name-edit"
						onClick={() => {
							setDraft(
								savedName ??
									normalizePlayerName(displayName) ??
									displayName,
							);
							setError(null);
							setEditing(true);
						}}
					>
						<IconPencil width={18} height={18} />
					</ActionIcon>
				</>
			)}
		</Group>
	);
}