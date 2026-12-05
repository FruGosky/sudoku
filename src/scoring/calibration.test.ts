import { describe, expect, it } from 'vitest';
import { SCORE_CALIBRATION_ANCHORS } from '@scoring/calibrationAnchors';
import { computeScore } from '@scoring/computeScore';

describe('score calibration anchors', () => {
	it.each(SCORE_CALIBRATION_ANCHORS)(
		'$id lands in the intended band',
		({ gameVariant, difficulty, solvedCount, elapsedMs, minScore, maxScore }) => {
			const { finalScore } = computeScore(
				solvedCount,
				elapsedMs,
				gameVariant,
				difficulty,
			);
			if (minScore !== undefined) {
				expect(finalScore).toBeGreaterThanOrEqual(minScore);
			}
			if (maxScore !== undefined) {
				expect(finalScore).toBeLessThanOrEqual(maxScore);
			}
		},
	);
});