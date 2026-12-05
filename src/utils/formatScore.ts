export function formatScorePoints(value: number): string {
	return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function formatTimeMultiplier(mult: number): string {
	return `×${mult.toFixed(2)}`;
}