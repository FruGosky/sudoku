export type Rng = {
	/** Uniform float in [0, 1). */
	next(): number;
};

export const defaultRng: Rng = {
	next: () => Math.random(),
};

export function mulberry32(seed: number): Rng {
	let state = seed >>> 0;
	return {
		next(): number {
			state += 0x6d2b79f5;
			let t = state;
			t = Math.imul(t ^ (t >>> 15), t | 1);
			t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		},
	};
}

export function hashStringToSeed(text: string): number {
	let hash = 2166136261;
	for (let i = 0; i < text.length; i++) {
		hash ^= text.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export function shuffle<T>(array: T[], rng: Rng = defaultRng): T[] {
	const copy = [...array];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(rng.next() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

export function randomInt(
	rng: Rng,
	minInclusive: number,
	maxInclusive: number,
): number {
	const span = maxInclusive - minInclusive + 1;
	return minInclusive + Math.floor(rng.next() * span);
}