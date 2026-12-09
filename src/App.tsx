import { GameToolbar } from '@components/GameToolbar';
import { DailyScreen } from '@components/DailyScreen';
import { HomeScreen } from '@components/HomeScreen';
import { KeyboardHints } from '@components/KeyboardHints';
import { NumberPad } from '@components/NumberPad';
import { LeaderboardButton } from '@components/LeaderboardButton';
import { SoundToggle } from '@components/SoundToggle';
import { UserAccountMenu } from '@components/UserAccountMenu';
import { SudokuBoard } from '@components/SudokuBoard';
import { GameModalsLoader } from '@modals/GameModalsLoader';
import { LeaderboardScreen } from '@components/LeaderboardScreen';
import { AdminEmailsScreen } from '@components/AdminEmailsScreen';
import { AdminUsersScreen } from '@components/AdminUsersScreen';
import { ProfileScreen } from '@components/ProfileScreen';
import { MatchHistoryModal } from '@modals/MatchHistoryModal';
import { EmailAuthModal } from '@modals/EmailAuthModal';
import { PlayerNameModal } from '@modals/PlayerNameModal';
import { PrivacyPolicyModal } from '@modals/PrivacyPolicyModal';
import { IconChevronLeft } from '@icons/UiIcons';
import { APP_VERSION } from '@/constants/appVersion';
import { useSudokuStore } from '@stores/useSudokuStore';
import {
	ActionIcon,
	Container,
	Group,
	Stack,
	Text,
	Title,
	Tooltip,
	UnstyledButton,
} from '@mantine/core';
import { useAuth } from '@/cloud/auth/useAuth';
import { usePlayerProfile } from '@/cloud/hooks/usePlayerProfile';
import { useAppRouteSync } from '@/routing/useAppRouteSync';
import { useDocumentTitle } from '@/routing/useDocumentTitle';
import { useEffect, useState } from 'react';
import './App.css';

export default function App() {
	const bootstrap = useSudokuStore((s) => s.bootstrap);
	const clearSelection = useSudokuStore((s) => s.clearSelection);
	const isBootstrapped = useSudokuStore((s) => s.isBootstrapped);
	const screen = useSudokuStore((s) => s.screen);
	const cells = useSudokuStore((s) => s.cells);
	const isGenerating = useSudokuStore((s) => s.isGenerating);
	const requestLeaveHome = useSudokuStore((s) => s.requestLeaveHome);
	const closeDailyHub = useSudokuStore((s) => s.closeDailyHub);
	const closeLeaderboardHub = useSudokuStore((s) => s.closeLeaderboardHub);
	const openLeaderboardHub = useSudokuStore((s) => s.openLeaderboardHub);
	const profileTarget = useSudokuStore((s) => s.profileTarget);
	const requestOpenProfile = useSudokuStore((s) => s.requestOpenProfile);
	const openProfileFromLeaderboard = useSudokuStore(
		(s) => s.openProfileFromLeaderboard,
	);
	const closeProfile = useSudokuStore((s) => s.closeProfile);
	const adminView = useSudokuStore((s) => s.adminView);
	const openAdminPanel = useSudokuStore((s) => s.openAdminPanel);
	const openAdminUsers = useSudokuStore((s) => s.openAdminUsers);
	const closeAdminPanel = useSudokuStore((s) => s.closeAdminPanel);
	const { passwordRecovery } = useAuth();
	const [editPlayerName, setEditPlayerName] = useState(false);
	const [matchHistoryOpen, setMatchHistoryOpen] = useState(false);
	const [accountAuthOpen, setAccountAuthOpen] = useState(false);

	useEffect(() => {
		if (passwordRecovery) setAccountAuthOpen(true);
	}, [passwordRecovery]);

	useEffect(() => {
		bootstrap();
	}, [bootstrap]);

	useAppRouteSync(isBootstrapped);

	const profileForTitle = usePlayerProfile(
		profileTarget !== null,
		profileTarget ?? { kind: 'self' },
		0,
	);
	useDocumentTitle(
		isBootstrapped,
		profileTarget ? profileForTitle.displayName : null,
	);

	if (!isBootstrapped) {
		return (
			<div className="app-shell app-shell--loading">
				<p className="sudoku-loading">Loading…</p>
			</div>
		);
	}

	const showProfile = profileTarget !== null;
	const showAdmin = adminView !== null;
	const onHome = screen === 'home' && !showProfile && !showAdmin;
	const onDaily = screen === 'daily' && !showProfile && !showAdmin;
	const onLeaderboard =
		screen === 'leaderboard' && !showProfile && !showAdmin;
	const onHub = onHome || onDaily || onLeaderboard;
	const gameReady = cells.length > 0 || isGenerating;

	return (
		<div
			className={`app-shell${
				showProfile || showAdmin
					? ' app-shell--profile'
					: onHub
						? ' app-shell--home'
						: ' app-shell--game'
			}`}
			onPointerDown={
				onHub
					? undefined
					: (e) => {
							const target = e.target as HTMLElement;
							if (
								!target.closest('.sudoku-grid') &&
								!target.closest('.number-pad')
							) {
								clearSelection();
							}
						}
			}
		>
			<Container
				size="sm"
				className={`app-container${
					showProfile || showAdmin
						? ' app-container--profile'
						: onHub
							? ' app-container--home'
							: ' app-container--game'
				}`}
				py="md"
			>
				<Stack
					gap={onHub ? 0 : 'xs'}
					className={
						showProfile || showAdmin
							? 'app-layout app-layout--profile'
							: onHub
								? 'app-layout app-layout--home'
								: 'app-layout app-layout--game'
					}
				>
					<header className="app-chrome">
					<Group justify="space-between" align="center" wrap="nowrap">
						<Group gap="xs" align="center" wrap="nowrap">
							{showProfile || showAdmin || !onHome ? (
								<Tooltip
									label={
										showProfile || showAdmin
											? 'Back'
											: onDaily || onLeaderboard
												? 'Home'
												: 'Home'
									}
									withArrow
								>
									<ActionIcon
										variant="subtle"
										size="lg"
										onClick={
											showProfile
												? closeProfile
												: showAdmin
													? closeAdminPanel
													: onDaily
														? closeDailyHub
														: onLeaderboard
															? closeLeaderboardHub
															: requestLeaveHome
										}
										aria-label={
											showProfile || showAdmin
												? 'Back to home'
												: 'Back to home'
										}
										className="app-back-btn"
									>
										<IconChevronLeft />
									</ActionIcon>
								</Tooltip>
							) : null}
							{showAdmin ? (
								<Title order={2} className="app-brand__profile-title">
									{adminView === 'users' ? 'Users' : 'Admins'}
								</Title>
							) : showProfile ? (
								<Title order={2} className="app-brand__profile-title">
									Profile
								</Title>
							) : onDaily ? (
								<Title order={2} className="app-brand__profile-title">
									Daily
								</Title>
							) : onLeaderboard ? (
								<Title order={2} className="app-brand__profile-title">
									Leaderboard
								</Title>
							) : onHome ? (
								<Group gap={3} align="baseline" className="app-brand">
									<Title order={2}>Sudoku</Title>
									<Text
										component="span"
										c="dimmed"
										className="app-brand__version"
									>
										v{APP_VERSION}
									</Text>
								</Group>
							) : (
								<UnstyledButton
									type="button"
									className="app-brand app-brand--link"
									onClick={requestLeaveHome}
									aria-label="Sudoku home. Leaves current game."
								>
									<Group gap={3} align="baseline" wrap="nowrap">
										<Title order={2}>Sudoku</Title>
										<Text
											component="span"
											c="dimmed"
											className="app-brand__version"
										>
											v{APP_VERSION}
										</Text>
									</Group>
								</UnstyledButton>
							)}
						</Group>
						<Group gap="xs">
							<LeaderboardButton onOpen={openLeaderboardHub} />
							<SoundToggle />
							<UserAccountMenu
								onOpenMatchHistory={() => setMatchHistoryOpen(true)}
								onOpenProfile={() =>
									requestOpenProfile({ kind: 'self' })
								}
								onOpenAccountAuth={() => setAccountAuthOpen(true)}
								onOpenAdmin={() => openAdminPanel()}
								onOpenAdminUsers={() => openAdminUsers()}
							/>
						</Group>
					</Group>
					{onHub || showProfile || showAdmin ? (
						<div className="app-chrome__divider" aria-hidden />
					) : null}
					</header>

					{showProfile && profileTarget ? (
						<ProfileScreen
							key={
								profileTarget.kind === 'user'
									? profileTarget.userId
									: 'self'
							}
							target={profileTarget}
						/>
					) : showAdmin && adminView === 'users' ? (
						<AdminUsersScreen />
					) : showAdmin ? (
						<AdminEmailsScreen />
					) : onHome ? (
						<HomeScreen
							onEditPlayerName={() => setEditPlayerName(true)}
							onOpenMatchHistory={() => setMatchHistoryOpen(true)}
							onOpenAccountAuth={() => setAccountAuthOpen(true)}
						/>
					) : onDaily ? (
						<DailyScreen
							onOpenProfile={(userId) =>
								requestOpenProfile({ kind: 'user', userId })
							}
						/>
					) : onLeaderboard ? (
						<LeaderboardScreen
							active
							onOpenProfile={(userId) => {
								openProfileFromLeaderboard(userId);
							}}
						/>
					) : gameReady ? (
						<div className="game-screen">
							<div className="game-screen__stage">
								<div className="game-screen__play">
									<GameToolbar
										onEditPlayerName={() => setEditPlayerName(true)}
									/>
									<div className="game-screen__board">
										<SudokuBoard />
									</div>
								</div>
							</div>
							<div className="game-screen__controls">
								<NumberPad />
								<KeyboardHints />
							</div>
							<div
								className="game-screen__ad-slot"
								aria-hidden
								data-ad-slot="reserved"
							/>
						</div>
					) : (
						<p className="sudoku-loading">Preparing puzzle…</p>
					)}
				</Stack>
			</Container>
			<GameModalsLoader />
			<EmailAuthModal
				opened={accountAuthOpen}
				onClose={() => setAccountAuthOpen(false)}
			/>
			<PrivacyPolicyModal />
			<PlayerNameModal
				editOpen={editPlayerName}
				onEditClose={() => setEditPlayerName(false)}
			/>
			<MatchHistoryModal
				opened={matchHistoryOpen}
				onClose={() => setMatchHistoryOpen(false)}
			/>
		</div>
	);
}