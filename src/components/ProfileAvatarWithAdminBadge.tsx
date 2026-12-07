import { resolvePublicProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import type { AvatarSource } from '@/cloud/profiles';
import type { AdminUserRole } from '@/admin/adminUserRole';
import { IconOwnerBadge, IconShieldFilled } from '@icons/UiIcons';
import { Avatar, Box, Tooltip } from '@mantine/core';
import type { CSSProperties } from 'react';

type Props = {
	displayName: string;
	avatarSource: AvatarSource;
	avatarPath: string | null;
	googleAvatarUrl: string | null;
	updatedAt: string;
	size?: number;
	role?: AdminUserRole | null;
};

export function ProfileAvatarWithAdminBadge({
	displayName,
	avatarSource,
	avatarPath,
	googleAvatarUrl,
	updatedAt,
	size = 44,
	role = null,
}: Props) {
	const badgeRole = role === 'user' || role === null ? null : role;
	const avatarUrl = resolvePublicProfileAvatarUrl({
		avatar_source: avatarSource,
		avatar_path: avatarPath,
		google_avatar_url: googleAvatarUrl,
		updated_at: updatedAt,
	});
	const fallback = displayName.charAt(0).toUpperCase();

	return (
		<Box
			className="profile-avatar-badge"
			style={{ '--avatar-badge-size': `${size}px` } as CSSProperties}
		>
			<Avatar
				src={avatarUrl ?? undefined}
				imageProps={{ referrerPolicy: 'no-referrer' }}
				alt=""
				radius="xl"
				size={size}
				color={avatarUrl ? undefined : 'gray'}
				variant={avatarUrl ? 'filled' : 'light'}
			>
				{fallback}
			</Avatar>
			{badgeRole === 'owner' ? (
				<Tooltip
					label="Owner"
					withArrow
					position="top"
				>
					<span
						className="profile-avatar-badge__shield profile-avatar-badge__shield--owner"
						aria-label="Owner"
					>
						<IconOwnerBadge />
					</span>
				</Tooltip>
			) : badgeRole === 'admin' ? (
				<Tooltip label="Admin" withArrow position="top">
					<span
						className="profile-avatar-badge__shield profile-avatar-badge__shield--admin"
						aria-label="Admin"
					>
						<IconShieldFilled />
					</span>
				</Tooltip>
			) : null}
		</Box>
	);
}