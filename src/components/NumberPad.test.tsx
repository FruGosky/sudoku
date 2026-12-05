import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { NumberPad } from '@components/NumberPad';
import { seedPlayingClassic } from '@/test/fixtures';
import { useSudokuStore } from '@stores/useSudokuStore';

function renderPad() {
	return render(
		<MantineProvider>
			<NumberPad />
		</MantineProvider>,
	);
}

describe('NumberPad', () => {
	beforeEach(() => {
		seedPlayingClassic();
	});

	it('hides pad key when digit is complete', () => {
		const cells = useSudokuStore.getState().cells;
		const solution = useSudokuStore.getState().solution;
		for (let r = 0; r < 9; r++) {
			for (let c = 0; c < 9; c++) {
				if (!cells[r][c].isLocked) {
					useSudokuStore.getState().applyDigitAt(
						{ row: r, col: c },
						solution[r][c],
					);
				}
			}
		}
		renderPad();
		expect(screen.queryByRole('button', { name: /^5$/ })).toBeNull();
	});

	it('arms digit on click when no selection (speed mode)', async () => {
		const user = userEvent.setup();
		const { container } = renderPad();
		const pad = container.querySelector('.number-pad')!;
		const key = [...pad.querySelectorAll('button')].find(
			(b) => b.textContent === '4',
		)!;
		await user.click(key);
		expect(useSudokuStore.getState().armedDigit).toBe(4);
	});

	it('shows armed styling when digit is in speed mode', () => {
		useSudokuStore.getState().toggleArmedDigit(4);
		const { container } = renderPad();
		const pad = container.querySelector('.number-pad')!;
		const key = [...pad.querySelectorAll('button')].find(
			(b) => b.textContent === '4',
		)!;
		expect(key.className).toContain('number-pad__key--armed');
	});
});