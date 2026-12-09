import { AccountAuthCard } from '@components/AccountAuthCard';
import { InstallAppHomeSection } from '@components/InstallAppHomeSection';
import { useAccountProfile } from '@/cloud/hooks/useAccountProfile';
import { useAuth } from '@/cloud/auth/useAuth';
import { useHomeBestScore } from '@/cloud/hooks/useHomeBestScore';
import { usePlayerName } from '@/player/playerName';
import { useSudokuStore } from '@stores/useSudokuStore';
import { formatScorePoints } from '@utils/formatScore';
import { Button, Paper, Text, UnstyledButton } from '@mantine/core';

type Props = {
	onEditPlayerName: () => void;
	onOpenMatchHistory: () => void;
	onOpenAccountAuth: () => void;
};

export function HomeScreen({
	onEditPlayerName,
	onOpenMatchHistory,
	onOpenAccountAuth,
}: Props) {
	const requestNewGame = useSudokuStore((s) => s.requestNewGame);
	const openDailyHub = useSudokuStore((s) => s.openDailyHub);
	const replayNotice = useSudokuStore((s) => s.replayNotice);
	const clearReplayNotice = useSudokuStore((s) => s.clearReplayNotice);
	const { user } = useAuth();
	const playerName = usePlayerName();
	const { profile, needsUsername } = useAccountProfile();
	const { bestScore, loading: bestLoading } = useHomeBestScore();

	const displayName =
		user && profile?.username_chosen
			? profile.display_name
			: needsUsername
				? null
				: playerName;

	return (
		<div className="home-screen">
			<div className="home-screen__atmosphere" aria-hidden>
				<div className="home-screen__grid-decor" />
			</div>

			<div className="home-screen__body">
				<Text size="sm" c="dimmed" className="home-screen__lede">
					Classic and Killer puzzles — chase your best score.
				</Text>
				{replayNotice ? (
					<Text size="sm" c="red" mb="xs">
						{replayNotice}{' '}
						<UnstyledButton type="button" onClick={clearReplayNotice}>
							Dismiss
						</UnstyledButton>
					</Text>
				) : null}

				<div className="home-screen__center">
					<Paper className="home-screen__profile" radius="lg" withBorder>
						<div className="home-screen__profile-inner">
							<div className="home-screen__profile-row">
								<Text
									size="xs"
									c="dimmed"
									tt="uppercase"
									fw={600}
									className="home-screen__label"
								>
									Player
								</Text>
								{displayName ? (
									<UnstyledButton
										type="button"
										className="home-screen__name-btn"
										onClick={onEditPlayerName}
										aria-label={`${displayName}. Tap to change name.`}
									>
										<Text fw={700} size="xl" className="home-screen__name">
											{displayName}
										</Text>
									</UnstyledButton>
								) : (
									<Button
										variant="light"
										size="compact-sm"
										onClick={onEditPlayerName}
									>
										{user ? 'Choose your username' : 'Set your name'}
									</Button>
								)}
							</div>
							<div className="home-screen__profile-row home-screen__profile-row--score">
								<Text
									size="xs"
									c="dimmed"
									tt="uppercase"
									fw={600}
									className="home-screen__label"
								>
									Best score
								</Text>
								<Text
									fw={800}
									className="home-screen__best-score"
									aria-label={
										bestScore !== null
											? `Best overall score ${formatScorePoints(bestScore)}`
											: 'No best score yet'
									}
								>
									{bestLoading
										? '…'
										: bestScore !== null
											? formatScorePoints(bestScore)
											: '—'}
								</Text>
							</div>
						</div>
					</Paper>
					<AccountAuthCard onOpenAccountAuth={onOpenAccountAuth} />
					<InstallAppHomeSection />
				</div>

				<div className="home-screen__actions">
					<Button
						size="lg"
						fullWidth
						onClick={openDailyHub}
						className="home-screen__cta"
					>
						Daily puzzle
					</Button>
					<Button
						size="md"
						fullWidth
						variant="light"
						onClick={requestNewGame}
					>
						New game
					</Button>
					<Button
						size="md"
						fullWidth
						variant="subtle"
						onClick={onOpenMatchHistory}
						className="home-screen__secondary"
					>
						Match history
					</Button>
				</div>
			</div>
		</div>
	);
}