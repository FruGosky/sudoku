import { IconPencil } from '@icons/UiIcons';
import { Tooltip } from '@mantine/core';
import { useRef } from 'react';

const SINGLE_CLICK_DELAY_MS = 250;

type Props = {
	onFillNotes: () => void;
	onClearNotes: () => void;
};

export function AdminAutoNotesButton({ onFillNotes, onClearNotes }: Props) {
	const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const scheduleFill = () => {
		if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
		clickTimerRef.current = setTimeout(() => {
			clickTimerRef.current = null;
			onFillNotes();
		}, SINGLE_CLICK_DELAY_MS);
	};

	const handleDoubleClick = () => {
		if (clickTimerRef.current) {
			clearTimeout(clickTimerRef.current);
			clickTimerRef.current = null;
		}
		onClearNotes();
	};

	return (
		<Tooltip
			label="Click: auto-fill notes from solved cells (run won't count on leaderboard). Double-click: clear all notes."
			withArrow
			multiline
			w={240}
		>
			<button
				type="button"
				className="game-toolbar__auto-notes-btn"
				onClick={scheduleFill}
				onDoubleClick={handleDoubleClick}
				aria-label="Auto notes. Double-click to clear all notes."
			>
				<IconPencil width={20} height={20} />
				<span className="game-toolbar__auto-notes-badge" aria-hidden>
					A
				</span>
			</button>
		</Tooltip>
	);
}