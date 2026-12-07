import {
	formatLeaderboardRank,
	podiumPlace,
} from '@leaderboard/podium';

type Props = {
	rank: number | null;
	className?: string;
};

export function PodiumRankLabel({ rank, className }: Props) {
	if (rank === null) {
		return <>—</>;
	}

	const podium = podiumPlace(rank);
	const podiumClass = podium
		? `leaderboard-table__rank leaderboard-table__rank--podium-${podium}`
		: 'leaderboard-table__rank';

	return (
		<span
			className={className ? `${podiumClass} ${className}` : podiumClass}
		>
			{formatLeaderboardRank(rank)}
		</span>
	);
}