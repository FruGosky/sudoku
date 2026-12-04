import {
	buildCageOutlinePaths,
	measureCellRect,
	type CageOutlinePath,
	type MeasuredCellRect,
} from '@engine/killer/cageBoundarySegments';
import { cageSumLabelCoord } from '@engine/killer/cageMap';
import { GRID_SIZE } from '@engine/constants';
import type { Cage } from '@/types/game.types';
import { type RefObject, useLayoutEffect, useState } from 'react';

export type CageLabelPlacement = {
	cageId: number;
	x: number;
	y: number;
	sum: number;
};

export type KillerCageLayout = {
	width: number;
	height: number;
	paths: CageOutlinePath[];
	labels: CageLabelPlacement[];
};

function measureLayout(
	surface: HTMLElement,
	cageMap: number[][],
	cages: Cage[],
): KillerCageLayout | null {
	const surfaceRect = surface.getBoundingClientRect();
	if (surfaceRect.width < 1 || surfaceRect.height < 1) return null;

	const cellRects = Array.from({ length: GRID_SIZE }, () =>
		Array<MeasuredCellRect | null>(GRID_SIZE).fill(null),
	);

	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			const el = surface.querySelector<HTMLElement>(
				`[data-cell-row="${row}"][data-cell-col="${col}"]`,
			);
			if (!el) return null;
			cellRects[row][col] = measureCellRect(el, surfaceRect);
		}
	}

	const filled = cellRects.every((row) => row.every((cell) => cell !== null));
	if (!filled) return null;

	const paths = buildCageOutlinePaths(
		cageMap,
		cages,
		cellRects as MeasuredCellRect[][],
	);

	const labels: CageLabelPlacement[] = cages.map((cage) => {
		const { row, col } = cageSumLabelCoord(cage);
		const rect = cellRects[row][col]!;
		return {
			cageId: cage.id,
			sum: cage.sum,
			x: rect.left + rect.padLeft + 1,
			y: rect.top + rect.padTop,
		};
	});

	return {
		width: surfaceRect.width,
		height: surfaceRect.height,
		paths,
		labels,
	};
}

export function useKillerCageLayout(
	overlayRef: RefObject<HTMLDivElement | null>,
	cageMap: number[][],
	cages: Cage[],
): KillerCageLayout | null {
	const [layout, setLayout] = useState<KillerCageLayout | null>(null);

	useLayoutEffect(() => {
		const surface = overlayRef.current?.parentElement;
		if (!surface) return;

		const update = () => {
			const next = measureLayout(surface, cageMap, cages);
			setLayout(next);
		};

		update();

		const observer = new ResizeObserver(() => update());
		observer.observe(surface);

		return () => observer.disconnect();
	}, [overlayRef, cageMap, cages]);

	return layout;
}