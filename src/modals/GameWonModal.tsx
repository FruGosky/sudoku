import { useAuth } from '@/cloud/auth/useAuth';
import { useSyncStatus } from '@/cloud/hooks/useSyncStatus';
import { ElapsedTimeStat } from '@components/ElapsedTimeStat';
import { formatGameModeLine } from '@/constants/gameLabels';
import { useSudokuStore } from '@stores/useSudokuStore';
import { IconArrowUp } from '@icons/UiIcons';
import { formatTimeMultiplier, formatScorePoints } from '@utils/formatScore';
import { EndGameModalShell } from '@modals/EndGameModalShell';
import { Button, Group, Modal, Stack, Text, Title } from '@mantine/core';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

export function GameWonModal() {
	const opened = useSudokuStore((s) => s.openedModal === 'gameWon');
	const playAgain = useSudokuStore((s) => s.playAgain);
	const previewLostBoard = useSudokuStore((s) => s.previewLostBoard);
	const difficulty = useSudokuStore((s) => s.difficulty);
	const gameVariant = useSudokuStore((s) => s.gameVariant);
	const lastWinScore = useSudokuStore((s) => s.lastWinScore);
	const playMode = useSudokuStore((s) => s.playMode);
	const { configured, user } = useAuth();
	const { pendingCount, syncing } = useSyncStatus();

	useEffect(() => {
		if (!opened) return;

		const duration = 2200;
		const end = Date.now() + duration;

		const frame = () => {
			confetti({
				particleCount: 3,
				angle: 60,
				spread: 55,
				origin: { x: 0, y: 0.65 },
				zIndex: 10000,
			});
			confetti({
				particleCount: 3,
				angle: 120,
				spread: 55,
				origin: { x: 1, y: 0.65 },
				zIndex: 10000,
			});
			if (Date.now() < end) requestAnimationFrame(frame);
		};

		frame();
	}, [opened]);

	return (
		<Modal
			opened={opened}
			onClose={() => {}}
			centered
			withCloseButton={false}
			closeOnClickOutside={false}
			closeOnEscape={false}
		>
			<EndGameModalShell>
				<Stack gap="md" align="center" w="100%">
					<Title order={3}>You won!</Title>
				<Text size="sm" fw={600}>
					{formatGameModeLine(gameVariant, difficulty)}
				</Text>
				{lastWinScore ? (
					<Stack gap={4} align="center" className="win-score">
						<Group
							gap={8}
							justify="center"
							align="baseline"
							wrap="nowrap"
							className="win-score__total-row"
						>
							<Text size="xl" fw={800} className="win-score__total">
								{formatScorePoints(lastWinScore.finalScore)} pts
							</Text>
							{lastWinScore.beatPreviousBy !== null &&
							lastWinScore.beatPreviousBy > 0 ? (
								<Group
									gap={4}
									align="baseline"
									wrap="nowrap"
									className="win-score__beat-inline"
								>
									<IconArrowUp
										className="win-score__beat-inline-icon"
										aria-hidden
									/>
									<Text
										component="span"
										size="lg"
										fw={700}
										className="win-score__beat-inline-delta"
									>
										+{formatScorePoints(lastWinScore.beatPreviousBy)}
									</Text>
								</Group>
							) : null}
						</Group>
						<Text size="sm" c="dimmed">
							{lastWinScore.solvedCount} solves · base{' '}
							{formatScorePoints(lastWinScore.baseScore)} ·{' '}
							{formatTimeMultiplier(lastWinScore.timeMult)}
							{lastWinScore.timeFineBonus !== 0 ? (
								<>
									{' · '}
									time{' '}
									{lastWinScore.timeFineBonus > 0 ? '+' : ''}
									{formatScorePoints(lastWinScore.timeFineBonus)}
								</>
							) : null}
						</Text>
						{playMode === 'daily' ? (
							lastWinScore.dailyForFun ? (
								<Text size="sm" c="dimmed" ta="center">
									For fun only — today&apos;s daily score is already locked in.
								</Text>
							) : lastWinScore.dailyLeaderboardSaved ? (
								lastWinScore.dailyPersonalBestImproved ? (
									<Text size="sm" fw={600} c="teal" ta="center">
										{lastWinScore.dailyCountedTowardTotal
											? `Daily saved — ${lastWinScore.dailiesPlayedTotal?.toLocaleString() ?? '1'} dailies completed`
											: 'New best for today\'s daily leaderboard'}
									</Text>
								) : (
									<Text size="sm" c="dimmed" ta="center">
										Today&apos;s daily score is on the board.
									</Text>
								)
							) : lastWinScore.leaderboardExcluded ? (
								<Text size="sm" c="red" ta="center" fw={600}>
									Admin test run — not saved to the daily board.
								</Text>
							) : configured && user ? (
								<Text size="sm" c="dimmed" ta="center">
									Saving to today&apos;s daily leaderboard…
								</Text>
							) : (
								<Text size="sm" c="dimmed" ta="center">
									Sign in to appear on today&apos;s daily leaderboard.
								</Text>
							)
						) : playMode === 'replay' ? (
							<Text size="sm" c="dimmed" ta="center">
								Replay run — not submitted to mode or daily leaderboards.
							</Text>
						) : lastWinScore.leaderboardSaved ? (
							lastWinScore.personalBestImproved ? (
								<Text size="sm" fw={600} c="teal">
									{lastWinScore.beatPreviousBy === null
										? user
											? 'First score for this mode — saved locally and to global board'
											: 'First score for this mode — saved to leaderboard'
										: user
											? 'New personal best — saved locally and to global board'
											: 'New personal best — saved to leaderboard'}
								</Text>
							) : (
								<Text size="sm" c="dimmed" ta="center">
									Personal best{' '}
									{formatScorePoints(lastWinScore.storedBestScore ?? 0)} saved
									(this run{' '}
									{formatScorePoints(lastWinScore.finalScore)})
								</Text>
							)
						) : lastWinScore.leaderboardExcluded ? (
							<Text size="sm" c="red" ta="center" fw={600}>
								Admin test run — not saved to the leaderboard.
							</Text>
						) : configured && user ? (
							<Text size="sm" c="dimmed" ta="center">
								Set your player name to save this device’s local leaderboard.
							</Text>
						) : (
							<Text size="sm" c="dimmed" ta="center">
								Set your player name or sign in to save scores.
							</Text>
						)}
						{user && (syncing || pendingCount > 0) ? (
							<Text size="xs" c="dimmed" ta="center">
								{syncing
									? 'Syncing with cloud…'
									: `${pendingCount} update(s) queued — will sync when online`}
							</Text>
						) : null}
					</Stack>
				) : null}
					<ElapsedTimeStat />
					<Button variant="default" onClick={previewLostBoard} fullWidth>
						View board
					</Button>
					<Button onClick={playAgain} fullWidth>
						{playMode === 'daily' ? 'Try again' : 'Play again'}
					</Button>
				</Stack>
			</EndGameModalShell>
		</Modal>
	);
}