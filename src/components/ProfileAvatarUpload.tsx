import { avatarErrorModalCopy } from '@/cloud/avatar/avatarErrorModalCopy';
import { AVATAR_ALLOWED_MIME_TYPES } from '@/cloud/avatar/constants';
import { resolveProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import {
	setProfileAvatarSource,
	uploadCustomAvatar,
} from '@/cloud/avatar/uploadCustomAvatar';
import {
	avatarFileIssueCopy,
	validateAvatarFile,
} from '@/cloud/avatar/validateAvatarFile';
import { getUserAvatarUrl } from '@/cloud/auth/avatarUrl';
import { useAuth } from '@/cloud/auth/useAuth';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { patchAccountProfile } from '@/cloud/profileStore';
import type { AvatarSource } from '@/cloud/profiles';
import { IconPencil } from '@icons/UiIcons';
import {
	Avatar,
	Box,
	Button,
	Modal,
	Stack,
	Text,
	UnstyledButton,
} from '@mantine/core';
import { useRef, useState } from 'react';

type Props = {
	displayName: string;
};

type ErrorModal = {
	title: string;
	message: string;
};

export function ProfileAvatarUpload({ displayName }: Props) {
	const { user, configured } = useAuth();
	const { profile } = useAccountProfile();
	const inputRef = useRef<HTMLInputElement>(null);
	const [pickerOpen, setPickerOpen] = useState(false);
	const [busy, setBusy] = useState(false);
	const [errorModal, setErrorModal] = useState<ErrorModal | null>(null);

	const canEdit = configured && user !== null;
	const googleUrl = user ? getUserAvatarUrl(user) : null;
	const avatarUrl = profile
		? resolveProfileAvatarUrl({ user, profile })
		: googleUrl;
	const currentSource: AvatarSource = profile?.avatar_source ?? 'google';

	function openPicker(): void {
		if (!canEdit || busy) return;
		setPickerOpen(true);
	}

	async function applyGoogle(): Promise<void> {
		if (!user || busy) return;
		setBusy(true);
		try {
			const saved = await setProfileAvatarSource('google', googleUrl);
			if (!saved) {
				setErrorModal(avatarErrorModalCopy(new Error('upload_failed')));
				return;
			}
			patchAccountProfile(saved);
			setPickerOpen(false);
		} finally {
			setBusy(false);
		}
	}

	async function applyInitials(): Promise<void> {
		if (busy) return;
		setBusy(true);
		try {
			const saved = await setProfileAvatarSource('initials', null);
			if (!saved) {
				setErrorModal(avatarErrorModalCopy(new Error('upload_failed')));
				return;
			}
			patchAccountProfile(saved);
			setPickerOpen(false);
		} finally {
			setBusy(false);
		}
	}

	function pickCustomFile(): void {
		inputRef.current?.click();
	}

	async function onFilePicked(file: File | null): Promise<void> {
		if (!file || busy) return;

		const issue = validateAvatarFile(file);
		if (issue) {
			setErrorModal(avatarFileIssueCopy(issue));
			if (inputRef.current) inputRef.current.value = '';
			return;
		}

		setBusy(true);
		try {
			const saved = await uploadCustomAvatar(file);
			if (!saved) {
				setErrorModal(avatarErrorModalCopy(new Error('upload_failed')));
				return;
			}
			patchAccountProfile(saved);
			setPickerOpen(false);
		} catch (err) {
			setErrorModal(avatarErrorModalCopy(err));
		} finally {
			setBusy(false);
			if (inputRef.current) inputRef.current.value = '';
		}
	}

	return (
		<>
			<Box className="profile-avatar-upload">
				<Box pos="relative" className="profile-avatar-upload__frame">
					<UnstyledButton
						type="button"
						className="profile-avatar-upload__avatar-btn"
						disabled={!canEdit || busy}
						aria-label="Profile photo options"
						onClick={openPicker}
					>
						<Avatar
							src={avatarUrl ?? undefined}
							imageProps={
								avatarUrl ? { referrerPolicy: 'no-referrer' } : undefined
							}
							size={72}
							radius="xl"
							color="gray"
						>
							{displayName.charAt(0).toUpperCase()}
						</Avatar>
					</UnstyledButton>
					{canEdit ? (
						<UnstyledButton
							type="button"
							className="profile-avatar-upload__edit"
							aria-label="Profile photo options"
							disabled={busy}
							onClick={openPicker}
						>
							<IconPencil width={16} height={16} />
						</UnstyledButton>
					) : null}
					<input
						ref={inputRef}
						type="file"
						accept={AVATAR_ALLOWED_MIME_TYPES.join(',')}
						className="profile-avatar-upload__input"
						tabIndex={-1}
						aria-hidden
						onChange={(e) => {
							const file = e.currentTarget.files?.[0] ?? null;
							void onFilePicked(file);
						}}
					/>
				</Box>
			</Box>

			<Modal
				opened={pickerOpen}
				onClose={() => {
					if (!busy) setPickerOpen(false);
				}}
				title="Profile photo"
				centered
				size="sm"
			>
				<Stack gap="md">
					<Text size="sm" c="dimmed">
						Choose what others see on your profile and the leaderboard.
					</Text>
					<Button
						variant={currentSource === 'google' ? 'filled' : 'light'}
						disabled={busy || !googleUrl}
						onClick={() => void applyGoogle()}
					>
						Google photo
					</Button>
					{!googleUrl ? (
						<Text size="xs" c="dimmed">
							No Google photo on this account.
						</Text>
					) : null}
					<Button
						variant={currentSource === 'custom' ? 'filled' : 'light'}
						disabled={busy}
						onClick={pickCustomFile}
					>
						Upload custom photo
					</Button>
					<Button
						variant={currentSource === 'initials' ? 'filled' : 'light'}
						disabled={busy}
						onClick={() => void applyInitials()}
					>
						Initials only
					</Button>
					<Text size="xs" c="dimmed">
						Initials use the first letter of your username.
					</Text>
				</Stack>
			</Modal>

			<Modal
				opened={errorModal !== null}
				onClose={() => setErrorModal(null)}
				title={errorModal?.title}
				centered
				size="sm"
			>
				<Text size="sm">{errorModal?.message}</Text>
				<Button fullWidth mt="lg" onClick={() => setErrorModal(null)}>
					OK
				</Button>
			</Modal>
		</>
	);
}