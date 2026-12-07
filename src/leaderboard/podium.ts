export type PodiumPlace = 1 | 2 | 3;

export function podiumPlace(rank: number | null): PodiumPlace | null {
	if (rank === 1 || rank === 2 || rank === 3) return rank;
	return null;
}

export const PODIUM_RANK_LABEL: Record<PodiumPlace, string> = {
	1: '1st place',
	2: '2nd place',
	3: '3rd place',
};

export function formatLeaderboardRank(rank: number): string {
	return `#${rank.toLocaleString('en-US').replace(/,/g, ' ')}`;
}