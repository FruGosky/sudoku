const STORAGE_KEY = 'sudoku.soundsEnabled';

let soundsEnabled = readInitial();

function readInitial(): boolean {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw === null) return true;
		return raw === 'true';
	} catch {
		return true;
	}
}

export function areSoundsEnabled(): boolean {
	return soundsEnabled;
}

export function setSoundsEnabled(value: boolean): void {
	soundsEnabled = value;
	try {
		localStorage.setItem(STORAGE_KEY, String(value));
	} catch {
		/* ignore */
	}
}