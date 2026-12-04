import { useKillerCageLayout } from '@hooks/useKillerCageLayout';
import { useSudokuStore } from '@stores/useSudokuStore';
import { useRef } from 'react';

export function KillerCageOverlay() {
	const cageMap = useSudokuStore((s) => s.cageMap);
	const cages = useSudokuStore((s) => s.cages);
	const overlayRef = useRef<HTMLDivElement>(null);
	const layout = useKillerCageLayout(overlayRef, cageMap, cages);

	return (
		<div ref={overlayRef} className="killer-cage-overlay" aria-hidden>
			{layout && (
				<>
					<svg
						className="killer-cage-overlay__svg"
						viewBox={`0 0 ${layout.width} ${layout.height}`}
						width={layout.width}
						height={layout.height}
					>
						{layout.paths.map((path) => (
							<path
								key={path.cageId}
								className="killer-cage-overlay__path"
								d={path.d}
								vectorEffect="nonScalingStroke"
							/>
						))}
					</svg>
					<div className="killer-cage-overlay__labels">
						{layout.labels.map((label) => (
							<span
								key={label.cageId}
								className="killer-cage-overlay__label"
								style={{ left: label.x, top: label.y }}
							>
								{label.sum}
							</span>
						))}
					</div>
				</>
			)}
		</div>
	);
}