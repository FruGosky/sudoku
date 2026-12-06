import { buildAppPath } from '@/routing/appRoutes';
import type { MatchHistoryEntry } from '@matchHistory/types';

export function replayShareId(entry: MatchHistoryEntry): string | null {
	return entry.serverId ?? null;
}

export function buildReplayShareUrl(shareId: string): string {
	const path = buildAppPath({ kind: 'replay', matchId: shareId });
	if (typeof window !== 'undefined') {
		return new URL(path, window.location.origin).href;
	}
	return path;
}