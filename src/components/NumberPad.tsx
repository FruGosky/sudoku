import { gameSounds } from '@audio/gameSounds';
import { useCompletedDigits } from '@hooks/useCompletedDigits';
import { useHighlightDigit } from '@hooks/useHighlightDigit';
import { IconPencil } from '@icons/UiIcons';
import { useSudokuStore } from '@stores/useSudokuStore';
import { cn } from '@utils/cn';
import { SimpleGrid, Tooltip } from '@mantine/core';

export function NumberPad() {
	const applyDigit = useSudokuStore((s) => s.applyDigit);
	const armedDigit = useSudokuStore((s) => s.armedDigit);
	const isNoteMode = useSudokuStore((s) => s.isNoteMode);
	const toggleNoteMode = useSudokuStore((s) => s.toggleNoteMode);
	const gameStatus = useSudokuStore((s) => s.gameStatus);
	const highlightDigit = useHighlightDigit();
	const completedDigits = useCompletedDigits();
	const disabled = gameStatus !== 'playing';

	return (
		<SimpleGrid
			cols={10}
			spacing="xs"
			className={cn('number-pad', isNoteMode && 'number-pad--notes-mode')}
		>
			<Tooltip label="Toggle notes (N / Tab)" withArrow>
				<button
					type="button"
					className={cn(
						'number-pad__notes-toggle',
						isNoteMode
							? 'number-pad__notes-toggle--on'
							: 'number-pad__notes-toggle--off',
					)}
					onClick={toggleNoteMode}
					disabled={disabled}
					aria-pressed={isNoteMode}
					aria-label="Toggle notes mode"
				>
					<IconPencil />
					<span
						className={cn(
							'number-pad__notes-dot',
							isNoteMode
								? 'number-pad__notes-dot--on'
								: 'number-pad__notes-dot--off',
						)}
					/>
				</button>
			</Tooltip>
			{Array.from({ length: 9 }, (_, i) => {
				const digit = i + 1;
				const isComplete = completedDigits.has(digit);

				if (isComplete) {
					return (
						<div
							key={digit}
							className="number-pad__slot number-pad__slot--empty"
							aria-hidden
						/>
					);
				}

				const isArmed = armedDigit === digit;
				const isMatch = highlightDigit === digit && !isArmed;

				return (
					<button
						key={digit}
						type="button"
						className={cn(
							'number-pad__key',
							isNoteMode
								? 'number-pad__key--notes'
								: 'number-pad__key--value',
							isArmed && 'number-pad__key--armed',
							isMatch && 'number-pad__key--match',
						)}
						onClick={() => {
							gameSounds.warmUp();
							applyDigit(digit);
						}}
						disabled={disabled}
						aria-pressed={isArmed}
					>
						{digit}
					</button>
				);
			})}
		</SimpleGrid>
	);
}