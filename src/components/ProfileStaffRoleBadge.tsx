import type { AdminUserRole } from '@/admin/adminUserRole';
import { adminUserRoleLabel } from '@/admin/adminUserRole';
import { IconOwnerBadge, IconShieldFilled } from '@icons/UiIcons';
import { Tooltip } from '@mantine/core';

type Props = {
	role: Extract<AdminUserRole, 'owner' | 'admin'>;
};

export function ProfileStaffRoleBadge({ role }: Props) {
	const label = adminUserRoleLabel(role);
	const Icon = role === 'owner' ? IconOwnerBadge : IconShieldFilled;

	return (
		<Tooltip label={label} withArrow position="top">
			<span
				className={`profile-staff-badge profile-staff-badge--${role}`}
				aria-label={label}
			>
				<Icon />
			</span>
		</Tooltip>
	);
}