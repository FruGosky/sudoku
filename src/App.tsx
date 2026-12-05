import { GameToolbar } from '@components/GameToolbar';
import { HomeScreen } from '@components/HomeScreen';
import { KeyboardHints } from '@components/KeyboardHints';
import { NumberPad } from '@components/NumberPad';
import { InstallAppButton } from '@components/InstallAppButton';
import { LeaderboardButton } from '@components/LeaderboardButton';
import { SoundToggle } from '@components/SoundToggle';
import { SudokuBoard } from '@components/SudokuBoard';
import { GameModalsLoader } from '@modals/GameModalsLoader';
import { LeaderboardModal } from '@modals/LeaderboardModal';
import { MatchHistoryModal } from '@modals/MatchHistoryModal';
import { PlayerNameModal } from '@modals/PlayerNameModal';
import { IconChevronLeft, IconMoon, IconSun } from '@icons/UiIcons';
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
	useMantineColorScheme,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import './App.css';

function ThemeToggle() {
	const { colorScheme, toggleColorScheme } = useMantineColorScheme();
	const isDark = colorScheme === 'dark';

	return (
		<Tooltip
			label={isDark ? 'Light mode' : 'Dark mode'}
			withArrow
		>
			<ActionIcon
				variant="light"
				size="lg"
				onClick={() => toggleColorScheme()}
				aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
			>
				{isDark ? <IconSun /> : <IconMoon />}
			</ActionIcon>
		</Tooltip>
	);
}

export default function App() {
	const bootstrap = useSudokuStore((s) => s.bootstrap);
	const clearSelection = useSudokuStore((s) => s.clearSelection);
	const isBootstrapped = useSudokuStore((s) => s.isBootstrapped);
	const screen = useSudokuStore((s) => s.screen);
	const cells = useSudokuStore((s) => s.cells);
	const isGenerating = useSudokuStore((s) => s.isGenerating);
	const requestLeaveHome = useSudokuStore((s) => s.requestLeaveHome);
	const [editPlayerName, setEditPlayerName] = useState(false);
	const [leaderboardOpen, setLeaderboardOpen] = useState(false);
	const [matchHistoryOpen, setMatchHistoryOpen] = useState(false);

	useEffect(() => {
		bootstrap();
	}, [bootstrap]);

	if (!isBootstrapped) {
		return (
			<div className="app-shell app-shell--loading">
				<p className="sudoku-loading">Loading…</p>
			</div>
		);
	}

	const onHome = screen === 'home';
	const gameReady = cells.length > 0 || isGenerating;

	return (
		<div
			className={`app-shell${onHome ? ' app-shell--home' : ' app-shell--game'}`}
			onPointerDown={
				onHome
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
				className={`app-container${onHome ? ' app-container--home' : ' app-container--game'}`}
				py="md"
			>
				<Stack
					gap={onHome ? 0 : 'xs'}
					className={
						onHome
							? 'app-layout app-layout--home'
							: 'app-layout app-layout--game'
					}
				>
					<header className="app-chrome">
					<Group justify="space-between" align="center" wrap="nowrap">
						<Group gap="xs" align="center" wrap="nowrap">
							{!onHome ? (
								<Tooltip label="Home" withArrow>
									<ActionIcon
										variant="subtle"
										size="lg"
										onClick={requestLeaveHome}
										aria-label="Back to home"
										className="app-back-btn"
									>
										<IconChevronLeft />
									</ActionIcon>
								</Tooltip>
							) : null}
							{onHome ? (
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
							<InstallAppButton />
							<LeaderboardButton
								onOpen={() => setLeaderboardOpen(true)}
							/>
							<SoundToggle />
							<ThemeToggle />
						</Group>
					</Group>
					{onHome ? <div className="app-chrome__divider" aria-hidden /> : null}
					</header>

					{onHome ? (
						<HomeScreen
							onEditPlayerName={() => setEditPlayerName(true)}
							onOpenMatchHistory={() => setMatchHistoryOpen(true)}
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
			<PlayerNameModal
				editOpen={editPlayerName}
				onEditClose={() => setEditPlayerName(false)}
			/>
			<LeaderboardModal
				opened={leaderboardOpen}
				onClose={() => setLeaderboardOpen(false)}
			/>
			<MatchHistoryModal
				opened={matchHistoryOpen}
				onClose={() => setMatchHistoryOpen(false)}
			/>
		</div>
	);
}