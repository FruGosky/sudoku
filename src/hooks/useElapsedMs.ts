import { displayElapsedMs } from '@utils/formatElapsed';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useEffect, useState } from 'react';

function isTimerActive(state: {
	gameStatus: string;
	openedModal: unknown;
	isGenerating: boolean;
}): boolean {
	return (
		state.gameStatus === 'playing' &&
		state.openedModal === null &&
		!state.isGenerating
	);
}

export function useElapsedMs(): number {
	const timerElapsedMs = useSudokuStore((s) => s.timerElapsedMs);
	const timerPlayingSince = useSudokuStore((s) => s.timerPlayingSince);
	const gameStatus = useSudokuStore((s) => s.gameStatus);
	const openedModal = useSudokuStore((s) => s.openedModal);
	const isGenerating = useSudokuStore((s) => s.isGenerating);

	const active = isTimerActive({ gameStatus, openedModal, isGenerating });
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		if (!active) {
			setNow(Date.now());
			return;
		}
		const id = window.setInterval(() => setNow(Date.now()), 1000);
		return () => window.clearInterval(id);
	}, [active, timerPlayingSince]);

	return displayElapsedMs(timerElapsedMs, active ? timerPlayingSince : null, now);
}