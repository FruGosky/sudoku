import { GRID_SIZE, KILLER_CAGE_INSET_GAP_PX } from '@engine/constants';
import { NO_CAGE } from '@engine/killer/cageMap';

export type CageSegment = {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
};

export type CageCellEdge = {
	row: number;
	col: number;
	side: 'top' | 'left' | 'bottom' | 'right';
};

export type CageCornerFlags = {
	top: boolean;
	left: boolean;
	bottom: boolean;
	right: boolean;
};

export type MeasuredCellRect = {
	left: number;
	top: number;
	right: number;
	bottom: number;
	padTop: number;
	padRight: number;
	padBottom: number;
	padLeft: number;
};

function segmentKey(x1: number, y1: number, x2: number, y2: number): string {
	if (x1 > x2 || (x1 === x2 && y1 > y2)) {
		return `${x2},${y2},${x1},${y1}`;
	}
	return `${x1},${y1},${x2},${y2}`;
}

export function getCageCornerFlags(
	cageMap: number[][],
	row: number,
	col: number,
): CageCornerFlags | null {
	const cageId = cageMap[row]?.[col] ?? NO_CAGE;
	if (cageId === NO_CAGE) return null;

	const inCage = (r: number, c: number) =>
		r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE && cageMap[r][c] === cageId;

	return {
		top: !inCage(row - 1, col),
		left: !inCage(row, col - 1),
		bottom: !inCage(row + 1, col),
		right: !inCage(row, col + 1),
	};
}

function pushCageCellEdgesForCoord(
	cageMap: number[][],
	row: number,
	col: number,
	edges: CageCellEdge[],
): void {
	const flags = getCageCornerFlags(cageMap, row, col);
	if (!flags) return;

	if (flags.top) edges.push({ row, col, side: 'top' });
	if (flags.left) edges.push({ row, col, side: 'left' });
	/* Each cage draws its own inset line; neighbors share a grid line but get two dashes */
	if (flags.bottom) edges.push({ row, col, side: 'bottom' });
	if (flags.right) edges.push({ row, col, side: 'right' });
}

export function buildCageCellEdges(cageMap: number[][]): CageCellEdge[] {
	const edges: CageCellEdge[] = [];

	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			pushCageCellEdgesForCoord(cageMap, row, col, edges);
		}
	}

	return edges;
}

export function buildCageCellEdgesForCage(
	cageMap: number[][],
	cageId: number,
): CageCellEdge[] {
	const edges: CageCellEdge[] = [];

	for (let row = 0; row < GRID_SIZE; row++) {
		for (let col = 0; col < GRID_SIZE; col++) {
			if ((cageMap[row]?.[col] ?? NO_CAGE) !== cageId) continue;
			pushCageCellEdgesForCoord(cageMap, row, col, edges);
		}
	}

	return edges;
}

/** Sharp-corner closed path from measured outline segments. */
export function segmentsToPathD(segments: CageSegment[]): string | null {
	if (segments.length === 0) return null;

	type Point = { x: number; y: number };
	const same = (a: Point, b: Point) =>
		Math.hypot(a.x - b.x, a.y - b.y) < 0.75;

	const segList = segments.map(
		(s) =>
			[
				{ x: s.x1, y: s.y1 },
				{ x: s.x2, y: s.y2 },
			] as [Point, Point],
	);

	const used = new Array(segList.length).fill(false);
	const parts: string[] = [];

	const appendChain = (startSeg: number) => {
		let [from, to] = segList[startSeg];
		used[startSeg] = true;
		const start = from;
		parts.push(`M ${from.x} ${from.y}`, `L ${to.x} ${to.y}`);
		let current = to;

		for (;;) {
			if (same(current, start)) {
				parts.push('Z');
				break;
			}

			let found = false;
			for (let i = 0; i < segList.length; i++) {
				if (used[i]) continue;
				const [a, b] = segList[i];
				if (same(a, current)) {
					parts.push(`L ${b.x} ${b.y}`);
					current = b;
					used[i] = true;
					found = true;
					break;
				}
				if (same(b, current)) {
					parts.push(`L ${a.x} ${a.y}`);
					current = a;
					used[i] = true;
					found = true;
					break;
				}
			}
			if (!found) break;
		}
	};

	for (let i = 0; i < segList.length; i++) {
		if (!used[i]) appendChain(i);
	}

	return parts.length > 0 ? parts.join(' ') : null;
}

export type CageOutlinePath = {
	cageId: number;
	d: string;
};

export function measureCellRect(
	el: HTMLElement,
	surfaceRect: DOMRect,
	gapPx = KILLER_CAGE_INSET_GAP_PX,
): MeasuredCellRect {
	const r = el.getBoundingClientRect();
	const s = getComputedStyle(el);

	return {
		left: r.left - surfaceRect.left,
		top: r.top - surfaceRect.top,
		right: r.right - surfaceRect.left,
		bottom: r.bottom - surfaceRect.top,
		padTop: parseFloat(s.borderTopWidth) + gapPx,
		padRight: parseFloat(s.borderRightWidth) + gapPx,
		padBottom: parseFloat(s.borderBottomWidth) + gapPx,
		padLeft: parseFloat(s.borderLeftWidth) + gapPx,
	};
}

export function mapCageEdgesToPixelSegments(
	edges: CageCellEdge[],
	cellRects: MeasuredCellRect[][],
	cageMap: number[][],
): CageSegment[] {
	const seen = new Set<string>();
	const segments: CageSegment[] = [];

	const add = (x1: number, y1: number, x2: number, y2: number) => {
		if (Math.hypot(x2 - x1, y2 - y1) < 0.5) return;
		const key = segmentKey(x1, y1, x2, y2);
		if (seen.has(key)) return;
		seen.add(key);
		segments.push({ x1, y1, x2, y2 });
	};

	for (const edge of edges) {
		const rect = cellRects[edge.row]?.[edge.col];
		const flags = getCageCornerFlags(cageMap, edge.row, edge.col);
		if (!rect || !flags) continue;

		switch (edge.side) {
			case 'top': {
				const y = rect.top + rect.padTop;
				const x1 = rect.left + (flags.left ? rect.padLeft : 0);
				const x2 = rect.right - (flags.right ? rect.padRight : 0);
				add(x1, y, x2, y);
				break;
			}
			case 'bottom': {
				const y = rect.bottom - rect.padBottom;
				const x1 = rect.left + (flags.left ? rect.padLeft : 0);
				const x2 = rect.right - (flags.right ? rect.padRight : 0);
				add(x1, y, x2, y);
				break;
			}
			case 'left': {
				const x = rect.left + rect.padLeft;
				const y1 = rect.top + (flags.top ? rect.padTop : 0);
				const y2 = rect.bottom - (flags.bottom ? rect.padBottom : 0);
				add(x, y1, x, y2);
				break;
			}
			case 'right': {
				const x = rect.right - rect.padRight;
				const y1 = rect.top + (flags.top ? rect.padTop : 0);
				const y2 = rect.bottom - (flags.bottom ? rect.padBottom : 0);
				add(x, y1, x, y2);
				break;
			}
		}
	}

	return segments;
}

export function buildCageOutlinePaths(
	cageMap: number[][],
	cages: { id: number }[],
	cellRects: MeasuredCellRect[][],
): CageOutlinePath[] {
	const paths: CageOutlinePath[] = [];

	for (const cage of cages) {
		const edges = buildCageCellEdgesForCage(cageMap, cage.id);
		const segments = mapCageEdgesToPixelSegments(edges, cellRects, cageMap);
		const d = segmentsToPathD(segments);
		if (d) paths.push({ cageId: cage.id, d });
	}

	return paths;
}