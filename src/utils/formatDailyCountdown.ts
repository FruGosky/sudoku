export function formatDailyCountdown(msRemaining: number): string {
	const totalSeconds = Math.max(0, Math.ceil(msRemaining / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	if (hours > 0) {
		return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
	}
	return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}