import {
	adminUserRole,
	adminUserRoleLabel,
	type AdminUserRole,
} from '@/admin/adminUserRole';
import { useAdminAccess } from '@/admin/adminAccess';
import {
	addAppAdminEmail,
	removeAppAdminEmail,
} from '@/cloud/appAdminEmails';
import type {
	AdminUserRow,
	AdminUsersStaffFilter,
} from '@/cloud/adminUsers';
import { useAdminUsersInfiniteScroll } from '@/cloud/hooks/useAdminUsersInfiniteScroll';
import { ProfileAvatarWithAdminBadge } from '@components/ProfileAvatarWithAdminBadge';
import { formatTimeAgo } from '@utils/formatTimeAgo';
import { useSudokuStore } from '@stores/useSudokuStore';
import {
	Anchor,
	Button,
	Center,
	Group,
	Loader,
	Modal,
	NativeSelect,
	Paper,
	Stack,
	Text,
	TextInput,
} from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

type PendingAdminAction =
	| { kind: 'grant'; row: AdminUserRow }
	| { kind: 'revoke'; row: AdminUserRow };

function roleTextColor(role: AdminUserRole): string {
	if (role === 'owner') return 'grape.6';
	if (role === 'admin') return 'yellow.7';
	return 'dimmed';
}

function UserRow({
	row,
	adminBusy,
	onOpenProfile,
	onRequestGrant,
	onRequestRevoke,
}: {
	row: AdminUserRow;
	adminBusy: boolean;
	onOpenProfile: (userId: string) => void;
	onRequestGrant: (row: AdminUserRow) => void;
	onRequestRevoke: (row: AdminUserRow) => void;
}) {
	const role = adminUserRole(row);
	const canGrant =
		role === 'user' && row.email !== null && row.email.trim().length > 0;
	const canRevoke = role === 'admin';

	return (
		<Paper withBorder radius="md" p="sm" className="admin-users-row">
			<Group wrap="nowrap" align="flex-start" gap="md">
				<ProfileAvatarWithAdminBadge
					displayName={row.displayName}
					avatarSource={row.avatarSource}
					avatarPath={row.avatarPath}
					googleAvatarUrl={row.googleAvatarUrl}
					updatedAt={row.updatedAt}
					role={role}
				/>
				<Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
					<Group justify="space-between" wrap="nowrap" gap="xs" align="flex-start">
						<Anchor
							component="button"
							type="button"
							size="sm"
							fw={600}
							className="admin-users-row__name"
							onClick={() => onOpenProfile(row.id)}
						>
							{row.displayName}
						</Anchor>
						<Text
							size="xs"
							c="dimmed"
							ff="monospace"
							className="admin-users-row__member"
						>
							#{row.memberNumber.toLocaleString()}
						</Text>
					</Group>
					<Text size="xs" c="dimmed" lineClamp={1}>
						{row.email ?? 'No email'}
					</Text>
					<Group justify="space-between" wrap="nowrap" gap="xs" align="center">
						<Group gap="xs">
							<Text size="xs" c="dimmed">
								Joined {formatTimeAgo(row.joinedAt)}
							</Text>
							<Text size="xs" c="dimmed" aria-hidden>
								·
							</Text>
							<Text
								size="xs"
								c={roleTextColor(role)}
								fw={role === 'user' ? 400 : 600}
							>
								{adminUserRoleLabel(role)}
							</Text>
						</Group>
						{canGrant ? (
							<Button
								size="compact-xs"
								variant="light"
								disabled={adminBusy}
								loading={adminBusy}
								onClick={() => onRequestGrant(row)}
							>
								Grant admin
							</Button>
						) : canRevoke ? (
							<Button
								size="compact-xs"
								variant="light"
								color="red"
								disabled={adminBusy}
								loading={adminBusy}
								onClick={() => onRequestRevoke(row)}
							>
								Revoke
							</Button>
						) : null}
					</Group>
				</Stack>
			</Group>
		</Paper>
	);
}

const STAFF_FILTER_OPTIONS: { value: AdminUsersStaffFilter; label: string }[] =
	[
		{ value: 'all', label: 'All accounts' },
		{ value: 'user', label: 'Users' },
		{ value: 'admin', label: 'Admins' },
	];

export function AdminUsersScreen() {
	const openProfileFromLeaderboard = useSudokuStore(
		(s) => s.openProfileFromLeaderboard,
	);
	const { refreshDbAdmins } = useAdminAccess();
	const [searchDraft, setSearchDraft] = useState('');
	const [search, setSearch] = useState('');
	const [staffFilter, setStaffFilter] =
		useState<AdminUsersStaffFilter>('all');

	useEffect(() => {
		const handle = window.setTimeout(() => {
			setSearch(searchDraft.trim());
		}, 300);
		return () => window.clearTimeout(handle);
	}, [searchDraft]);

	const {
		users,
		loading,
		loadingMore,
		hasMore,
		error,
		loadMore,
		patchUser,
	} = useAdminUsersInfiniteScroll(true, { search, staffFilter });
	const sentinelRef = useRef<HTMLDivElement>(null);
	const [adminBusyId, setAdminBusyId] = useState<string | null>(null);
	const [adminActionError, setAdminActionError] = useState<string | null>(
		null,
	);
	const [pendingAction, setPendingAction] =
		useState<PendingAdminAction | null>(null);

	useEffect(() => {
		const node = sentinelRef.current;
		if (!node) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) loadMore();
			},
			{ rootMargin: '160px' },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, [loadMore, users.length, hasMore]);

	async function confirmPendingAction(): Promise<void> {
		if (!pendingAction || adminBusyId) return;
		const { row } = pendingAction;
		if (!row.email) return;

		setAdminBusyId(row.id);
		setAdminActionError(null);

		if (pendingAction.kind === 'grant') {
			const result = await addAppAdminEmail(row.email);
			setAdminBusyId(null);
			if (!result.ok) {
				setAdminActionError(result.error);
				return;
			}
			patchUser(row.id, { isDbAdmin: true, isOwner: false });
		} else {
			if (adminUserRole(row) !== 'admin') {
				setAdminBusyId(null);
				setPendingAction(null);
				return;
			}
			const result = await removeAppAdminEmail(row.email);
			setAdminBusyId(null);
			if (!result.ok) {
				setAdminActionError(result.error);
				return;
			}
			patchUser(row.id, { isDbAdmin: false, isOwner: false });
		}

		setPendingAction(null);
		setAdminActionError(null);
		await refreshDbAdmins();
	}

	const hasActiveQuery = search.length > 0 || staffFilter !== 'all';

	return (
		<Stack gap="md" className="admin-users-screen">
			<Group align="flex-end" wrap="wrap" gap="sm">
				<TextInput
					label="Search"
					placeholder="Name or email"
					value={searchDraft}
					onChange={(e) => setSearchDraft(e.currentTarget.value)}
					style={{ flex: 1, minWidth: '12rem' }}
				/>
				<NativeSelect
					label="Show"
					value={staffFilter}
					data={STAFF_FILTER_OPTIONS.map((o) => ({
						value: o.value,
						label: o.label,
					}))}
					onChange={(e) =>
						setStaffFilter(e.currentTarget.value as AdminUsersStaffFilter)
					}
					style={{ minWidth: '10rem' }}
				/>
			</Group>
			<Modal
				opened={pendingAction !== null}
				onClose={() => {
					if (adminBusyId) return;
					setPendingAction(null);
				}}
				title={
					pendingAction?.kind === 'grant' ? 'Grant admin' : 'Revoke admin'
				}
				centered
				size="sm"
			>
				{pendingAction ? (
					<Stack gap="md">
						<Text size="sm">
							{pendingAction.kind === 'grant' ? (
								<>
									Grant admin access to{' '}
									<Text span fw={600}>
										{pendingAction.row.displayName}
									</Text>
									{pendingAction.row.email ? (
										<>
											{' '}
											(
											<Text span c="dimmed">
												{pendingAction.row.email}
											</Text>
											)
										</>
									) : null}
									?
								</>
							) : (
								<>
									Revoke admin access from{' '}
									<Text span fw={600}>
										{pendingAction.row.displayName}
									</Text>
									? They will keep a normal user account.
								</>
							)}
						</Text>
						{adminActionError ? (
							<Text size="sm" c="red">
								{adminActionError}
							</Text>
						) : null}
						<Group gap="xs" justify="flex-end">
							<Button
								variant="default"
								disabled={adminBusyId === pendingAction.row.id}
								onClick={() => setPendingAction(null)}
							>
								Cancel
							</Button>
							<Button
								color={pendingAction.kind === 'revoke' ? 'red' : undefined}
								loading={adminBusyId === pendingAction.row.id}
								onClick={() => void confirmPendingAction()}
							>
								{pendingAction.kind === 'grant' ? 'Grant' : 'Revoke'}
							</Button>
						</Group>
					</Stack>
				) : null}
			</Modal>
			{adminActionError && !pendingAction ? (
				<Text size="sm" c="red">
					{adminActionError}
				</Text>
			) : null}
			{loading ? (
				<Text size="sm" c="dimmed">
					Loading users…
				</Text>
			) : error ? (
				<Text size="sm" c="red">
					{error}
				</Text>
			) : users.length === 0 ? (
				<Text size="sm" c="dimmed">
					{hasActiveQuery ? 'No users match your filters.' : 'No users yet.'}
				</Text>
			) : (
				<Stack gap="xs">
					{users.map((row) => (
						<UserRow
							key={row.id}
							row={row}
							adminBusy={adminBusyId === row.id}
							onOpenProfile={openProfileFromLeaderboard}
							onRequestGrant={(r) => {
								setAdminActionError(null);
								setPendingAction({ kind: 'grant', row: r });
							}}
							onRequestRevoke={(r) => {
								setAdminActionError(null);
								setPendingAction({ kind: 'revoke', row: r });
							}}
						/>
					))}
				</Stack>
			)}
			{loadingMore ? (
				<Center py="sm">
					<Loader size="sm" />
				</Center>
			) : null}
			<div ref={sentinelRef} className="admin-users-screen__sentinel" aria-hidden />
		</Stack>
	);
}