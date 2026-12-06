import { useIsAdmin } from '@/admin/useIsAdmin';
import { resolveProfileAvatarUrl } from '@/cloud/avatar/resolveAvatarUrl';
import { signInWithGoogle, signOut } from '@/cloud/auth/session';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import { IconMoon, IconSun } from '@icons/UiIcons';
import { usePlayerName } from '@/player/playerName';
import {
	Avatar,
	Box,
	Menu,
	Text,
	UnstyledButton,
	useMantineColorScheme,
} from '@mantine/core';
import { useState } from 'react';

type Props = {
	onOpenMatchHistory: () => void;
	onOpenProfile: () => void;
	onOpenEmailAuth: () => void;
	onOpenAdmin?: () => void;
};

function GuestAvatarGlyph() {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="currentColor"
			aria-hidden
		>
			<path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
		</svg>
	);
}

export function UserAccountMenu({
	onOpenMatchHistory,
	onOpenProfile,
	onOpenEmailAuth,
	onOpenAdmin,
}: Props) {
	const { configured, user } = useAuth();
	const isAdmin = useIsAdmin();
	const { profile } = useAccountProfile();
	const { colorScheme, toggleColorScheme } = useMantineColorScheme();
	const isDark = colorScheme === 'dark';
	const [signInBusy, setSignInBusy] = useState(false);
	const [signInError, setSignInError] = useState<string | null>(null);

	const localName = usePlayerName();
	const avatarUrl = user
		? resolveProfileAvatarUrl({ user, profile: profile ?? null })
		: null;

	const title =
		user && profile?.username_chosen
			? profile.display_name
			: user
				? (user.email ?? 'Account')
				: localName ?? 'Guest';

	const avatarFallback =
		user && (profile?.username_chosen || user.email)
			? title.charAt(0).toUpperCase()
			: localName
				? localName.charAt(0).toUpperCase()
				: null;

	return (
		<Menu
			shadow="md"
			width={260}
			position="bottom-end"
			withinPortal
			classNames={{
				dropdown: 'account-menu__dropdown',
				item: 'account-menu__item',
			}}
		>
			<Menu.Target>
				<UnstyledButton
					className="account-menu__trigger"
					aria-label={`Menu for ${title}`}
				>
					<Avatar
						src={avatarUrl ?? undefined}
						imageProps={{ referrerPolicy: 'no-referrer' }}
						alt=""
						radius="xl"
						size={36}
						color={user ? undefined : 'gray'}
						variant={user && avatarUrl ? 'filled' : 'light'}
						className="account-menu__avatar"
					>
						{avatarFallback ?? <GuestAvatarGlyph />}
					</Avatar>
				</UnstyledButton>
			</Menu.Target>

			<Menu.Dropdown>
				<Box className="account-menu__header">
					<Text size="sm" fw={600} lineClamp={1}>
						{title}
					</Text>
					{user?.email ? (
						<Text size="xs" c="dimmed" lineClamp={1} mt={2}>
							{user.email}
						</Text>
					) : !user ? (
						<Text size="xs" c="dimmed" mt={2}>
							Not signed in
						</Text>
					) : null}
				</Box>
				<div className="account-menu__header-divider" aria-hidden />

				<Menu.Item onClick={onOpenProfile}>Profile</Menu.Item>

				<Menu.Item onClick={onOpenMatchHistory}>Match history</Menu.Item>

				{isAdmin && user && onOpenAdmin ? (
					<Menu.Item onClick={onOpenAdmin}>Admins</Menu.Item>
				) : null}

				{configured && !user ? (
					<>
						<Menu.Item
							disabled={signInBusy}
							onClick={() => {
								setSignInBusy(true);
								setSignInError(null);
								void signInWithGoogle().then(({ error }) => {
									setSignInBusy(false);
									if (error) setSignInError(error);
								});
							}}
						>
							{signInBusy ? 'Opening Google…' : 'Continue with Google'}
						</Menu.Item>
						<Menu.Item onClick={onOpenEmailAuth}>
							Sign in with email
						</Menu.Item>
					</>
				) : null}

				{signInError ? (
					<Text size="xs" c="red" px="sm" py={4}>
						{signInError}
					</Text>
				) : null}

				<Menu.Divider className="account-menu__divider" />

				<Menu.Item
					leftSection={isDark ? <IconSun /> : <IconMoon />}
					onClick={() => toggleColorScheme()}
				>
					{isDark ? 'Light mode' : 'Dark mode'}
				</Menu.Item>

				{user ? (
					<>
						<Menu.Divider className="account-menu__divider" />
						<Menu.Item
							color="red"
							onClick={() => {
								void signOut();
							}}
						>
							Sign out
						</Menu.Item>
					</>
				) : null}
			</Menu.Dropdown>
		</Menu>
	);
}