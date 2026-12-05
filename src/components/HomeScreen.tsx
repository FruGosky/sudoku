import { getPlayerBestOverallScore } from '@leaderboard/playerBestOverall';
import { usePlayerName } from '@/player/playerName';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Button, Paper, Text, UnstyledButton } from '@mantine/core';

type Props = {
	onEditPlayerName: () => void;
	onOpenMatchHistory: () => void;
};

export function HomeScreen({
	onEditPlayerName,
	onOpenMatchHistory,
}: Props) {
	const requestNewGame = useSudokuStore((s) => s.requestNewGame);
	const playerName = usePlayerName();
	const best =
		playerName !== null ? getPlayerBestOverallScore(playerName) : null;

	return (
		<div className="home-screen">
			<div className="home-screen__atmosphere" aria-hidden>
				<div className="home-screen__grid-decor" />
			</div>

			<div className="home-screen__body">
				<Text size="sm" c="dimmed" className="home-screen__lede">
					Classic and Killer puzzles — chase your best score.
				</Text>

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
								{playerName ? (
									<UnstyledButton
										type="button"
										className="home-screen__name-btn"
										onClick={onEditPlayerName}
										aria-label={`${playerName}. Tap to change name.`}
									>
										<Text fw={700} size="xl" className="home-screen__name">
											{playerName}
										</Text>
									</UnstyledButton>
								) : (
									<Button
										variant="light"
										size="compact-sm"
										onClick={onEditPlayerName}
									>
										Set your name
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
										best
											? `Best overall score ${best.finalScore}`
											: 'No best score yet'
									}
								>
									{best ? best.finalScore.toLocaleString() : '—'}
								</Text>
							</div>
						</div>
					</Paper>
				</div>

				<div className="home-screen__actions">
					<Button
						size="lg"
						fullWidth
						onClick={requestNewGame}
						className="home-screen__cta"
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