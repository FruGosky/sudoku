import { areSoundsEnabled } from '@audio/soundSettings';

let audioContext: AudioContext | null = null;

function canPlay(): boolean {
	return areSoundsEnabled();
}

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioContext) {
		const w = window as Window &
			typeof globalThis & { webkitAudioContext?: typeof AudioContext };
		const Ctx = window.AudioContext ?? w.webkitAudioContext;
		if (!Ctx) return null;
		audioContext = new Ctx();
	}
	return audioContext;
}

async function ensureRunning(): Promise<AudioContext | null> {
	const ctx = getContext();
	if (!ctx) return null;
	if (ctx.state === 'suspended') {
		try {
			await ctx.resume();
		} catch {
			return null;
		}
	}
	return ctx;
}

function playTone(
	frequency: number,
	durationMs: number,
	type: OscillatorType = 'sine',
	volume = 0.12,
): void {
	if (!canPlay()) return;
	void ensureRunning().then((ctx) => {
		if (!ctx) return;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = type;
		osc.frequency.value = frequency;
		gain.gain.value = volume;
		osc.connect(gain);
		gain.connect(ctx.destination);
		const now = ctx.currentTime;
		gain.gain.setValueAtTime(volume, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
		osc.start(now);
		osc.stop(now + durationMs / 1000 + 0.02);
	});
}

function playSequence(
	notes: { freq: number; ms: number; type?: OscillatorType }[],
	gapMs = 0,
): void {
	if (!canPlay()) return;
	void ensureRunning().then((ctx) => {
		if (!ctx) return;
		let offset = 0;
		for (const note of notes) {
			const startAt = ctx.currentTime + offset / 1000;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = note.type ?? 'sine';
			osc.frequency.value = note.freq;
			gain.gain.value = 0.1;
			osc.connect(gain);
			gain.connect(ctx.destination);
			gain.gain.setValueAtTime(0.1, startAt);
			gain.gain.exponentialRampToValueAtTime(
				0.001,
				startAt + note.ms / 1000,
			);
			osc.start(startAt);
			osc.stop(startAt + note.ms / 1000 + 0.02);
			offset += note.ms + gapMs;
		}
	});
}

export const gameSounds = {
	warmUp: () => {
		void ensureRunning();
	},
	place: () => playTone(520, 55, 'triangle', 0.1),
	digitComplete: () =>
		playSequence([
			{ freq: 660, ms: 70, type: 'triangle' },
			{ freq: 880, ms: 90, type: 'triangle' },
			{ freq: 1175, ms: 130, type: 'sine' },
		]),
	wrong: () => {
		playTone(180, 120, 'square', 0.08);
		setTimeout(() => playTone(140, 140, 'square', 0.07), 70);
	},
	win: () =>
		playSequence([
			{ freq: 523, ms: 100 },
			{ freq: 659, ms: 100 },
			{ freq: 784, ms: 100 },
			{ freq: 1047, ms: 180, type: 'triangle' },
		]),
	lose: () =>
		playSequence([
			{ freq: 392, ms: 140, type: 'triangle' },
			{ freq: 330, ms: 140, type: 'triangle' },
			{ freq: 262, ms: 220, type: 'triangle' },
		]),
};