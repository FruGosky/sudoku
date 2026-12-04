import { getCompletedDigits } from '@engine/completedDigits';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useMemo } from 'react';

export function useCompletedDigits(): Set<number> {
	const cells = useSudokuStore((s) => s.cells);
	return useMemo(() => getCompletedDigits(cells), [cells]);
}