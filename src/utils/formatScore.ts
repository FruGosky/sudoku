export function formatScorePoints(value: number): string {
	return value
		.toLocaleString('en-US', { maximumFractionDigits: 0 })
		.replace(/,/g, ' ');
}

export function formatTimeMultiplier(mult: number): string {
	return `×${mult.toFixed(2)}`;
}