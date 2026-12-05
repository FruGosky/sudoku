/** Points for each cell the player solved (not starting givens). */
export const POINTS_PER_CELL = 100;

/** Neutral par pace: one second per cell in the formula parSeconds = n × this. */
export const PAR_SECONDS_PER_CELL = 10;

export const TIME_MULT_MIN = 0.85;
export const TIME_MULT_MAX = 1.35;
/** Multiplier when finished exactly at par time. */
export const TIME_MULT_AT_PAR = 1;
/** How much mult changes per unit of (ratio − 1), ratio = par / elapsed. */
export const TIME_MULT_SLOPE = 0.25;

/**
 * After mult: add `−trunc((elapsed − par) / 1s)` so faster-than-par gains pts.
 * Same puzzle, 2s apart ⇒ 2 pts difference when mult rounds the same.
 */