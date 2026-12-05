import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'sudoku.playerName';
export const PLAYER_NAME_MAX_LENGTH = 20;

let cachedName: string | null = readStoredName();
const listeners = new Set<() => void>();

function readStoredName(): string | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw === null) return null;
		return normalizePlayerName(raw);
	} catch {
		return null;
	}
}

export function normalizePlayerName(raw: string): string | null {
	const trimmed = raw.trim().replace(/\s+/g, ' ');
	if (trimmed.length < 1 || trimmed.length > PLAYER_NAME_MAX_LENGTH) return null;
	if (/[\x00-\x1F\x7F]/.test(trimmed)) return null;
	return trimmed;
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function notify(): void {
	for (const listener of listeners) listener();
}

export function getPlayerName(): string | null {
	return cachedName;
}

export function setPlayerName(raw: string): boolean {
	const normalized = normalizePlayerName(raw);
	if (!normalized) return false;
	if (cachedName === normalized) return true;
	cachedName = normalized;
	try {
		localStorage.setItem(STORAGE_KEY, normalized);
	} catch {
		/* ignore */
	}
	notify();
	return true;
}

/** Test helper */
export function resetPlayerNameForTests(): void {
	cachedName = null;
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		/* ignore */
	}
	notify();
}

export function usePlayerName(): string | null {
	return useSyncExternalStore(subscribe, getPlayerName, () => null);
}