import { GameToolbar } from '@components/GameToolbar';
import { KeyboardHints } from '@components/KeyboardHints';
import { NumberPad } from '@components/NumberPad';
import { InstallAppButton } from '@components/InstallAppButton';
import { SoundToggle } from '@components/SoundToggle';
import { SudokuBoard } from '@components/SudokuBoard';
import { GameModalsLoader } from '@modals/GameModalsLoader';
import { PlayerNameModal } from '@modals/PlayerNameModal';
import { IconMoon, IconSun } from '@icons/UiIcons';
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
	const cells = useSudokuStore((s) => s.cells);
	const [hasBootstrapped, setHasBootstrapped] = useState(false);
	const [editPlayerName, setEditPlayerName] = useState(false);

	useEffect(() => {
		bootstrap();
		setHasBootstrapped(true);
	}, [bootstrap]);

	if (!hasBootstrapped || cells.length === 0) {
		return (
			<div className="app-shell app-shell--loading">
				<p className="sudoku-loading">Loading…</p>
			</div>
		);
	}

	return (
		<div
			className="app-shell"
			onPointerDown={(e) => {
				const target = e.target as HTMLElement;
				if (
					!target.closest('.sudoku-grid') &&
					!target.closest('.number-pad')
				) {
					clearSelection();
				}
			}}
		>
			<Container size="sm" className="app-container" py="md">
				<Stack gap="md">
					<Group justify="space-between" align="center">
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
						<Group gap="xs">
							<InstallAppButton />
							<SoundToggle />
							<ThemeToggle />
						</Group>
					</Group>
					<GameToolbar onEditPlayerName={() => setEditPlayerName(true)} />
					<SudokuBoard />
					<NumberPad />
					<KeyboardHints />
				</Stack>
			</Container>
			<GameModalsLoader />
			<PlayerNameModal
				editOpen={editPlayerName}
				onEditClose={() => setEditPlayerName(false)}
			/>
		</div>
	);
}