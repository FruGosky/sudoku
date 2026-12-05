# Score calibration

How final scores are computed, what product rules they should satisfy, and how to retune constants without breaking those rules.

Implementation lives in `src/scoring/`. **Tests are the contract** — when in doubt, update constants and anchors until tests pass.

---

## Product goals (owner intent)

### Five-digit band

- **Most finishes** should land between **10,000 and 100,000** points.
- **Classic extreme** at strong speed should stay **below 100,000**.
- **Killer extreme** at a genuinely strong first clear (on the order of **~21 minutes** for a full grid with no givens) should be able to **exceed 100,000**. That is the main “ceiling” escape hatch — not sub-minute classic easy.
- Very slow classic easy (roughly **6–8 minutes** on a heavy easy board) should sit in the **low** end of the band (or slightly under design anchors), not beat harder difficulties.

Scores are **not** reduced for admin **auto notes**. Auto notes only set `leaderboardExcluded` so that run is not uploaded to the leaderboard; the same formula still applies for match history and the win modal.

### Difficulty should matter more than raw speed on easy

When players use a **typical (“common”) pace** for their skill:

```text
easy < medium < hard < extreme
```

(within **classic** and separately within **killer**).

**Speedrun exception (one tier only):** a **fast** run on difficulty *D* may beat the **common** score on *D+1*, but must **not** beat **common** on *D+2*.

| Fast run on… | May beat common on… | Must lose to common on… |
|--------------|---------------------|-------------------------|
| Easy         | Medium              | Hard                    |
| Medium       | Hard                | Extreme                 |
| Hard         | Extreme             | —                       |

Example (classic): a **fast easy** (~1:50) can outscore someone’s **medium at normal pace**, but should **not** outscore **hard at normal pace**. Same logic applies to killer, with different reference times and cell counts.

### What scores are based on

- **`solvedCount`** — cells the player locked correctly, **excluding givens**. Fewer givens on a random easy board means a lower ceiling even if the clock is fast.
- **`elapsedMs`** — frozen timer at win.
- **`gameVariant`** — classic vs killer (`KILLER_BASE_SCORE_MULT`).
- **`difficulty`** — selected at new game; drives base weight and par time (see below).

---

## Reference paces (playtesting, Dec 2025)

These are **not** hard caps in the game; they anchor tests and calibration.

### Classic easy (your notes)

| Pace        | Approx. time | Notes                                      |
|-------------|--------------|--------------------------------------------|
| Slow        | 6–8 min      | Upper bound of “slow”; nobody much slower  |
| Common      | ~4 min       | Normal comfortable solve                   |
| Comfortable | ~2:40        | Fast for you, not all-out                  |
| Fast        | ~1:50        | Rough floor for a strong easy clear        |

### Killer

| Pace   | Example                                      |
|--------|----------------------------------------------|
| Hard   | ~12:36 at fast-but-not-perfect (killer hard) |
| Extreme | Strong first clear ~**21 min** → **>100k**; typical solves **26–32+ min** in band |

Older calibration used unrealistic killer extreme times (8–11 min); those were removed in favour of the above.

---

## Formula (high level)

```text
rawBase = POINTS_PER_CELL × solvedCount^SCORE_SIZE_EXPONENT × DIFFICULTY_SCORE_MULT[difficulty]
if killer: rawBase × KILLER_BASE_SCORE_MULT

parSeconds = solvedCount × PAR_SECONDS_PER_CELL_BY_DIFFICULTY[difficulty]

timeMult = clamp(1 + TIME_MULT_SLOPE × (parSeconds / elapsedSeconds − 1), MIN, MAX)

timeFineBonus = −trunc((elapsedMs − parMs) / 1s) × TIME_FINE_POINTS_PER_SECOND
                − tiebreak(100ms slices within the second)

finalScore = round(rawBase × timeMult) + timeFineBonus
```

**Why super-linear `solvedCount^exponent`?** Harder boards usually have more empty cells; a mild exponent helps extreme/killer bases without a huge lookup table.

**Why par varies by difficulty?** If easy used the same par per cell as extreme, a very fast easy run would earn huge time multipliers and **beat harder difficulties at common pace**. Longer par on easy (and higher `DIFFICULTY_SCORE_MULT` on hard tiers) enforces the ladder in `difficultyOrdering.test.ts`.

**Why a time mult cap (`TIME_MULT_MAX`)?** Once you are much faster than par, the multiplier stops growing; extra reward comes mostly from **time fine bonus** (points per second under par). Ultra-short clocks do not explode the score without enough cells / difficulty weight.

---

## Where to change numbers

| File | Purpose |
|------|---------|
| `src/scoring/constants.ts` | Global knobs: `POINTS_PER_CELL`, exponent, killer mult, `DIFFICULTY_SCORE_MULT`, par per difficulty, mult min/max/slope, fine points per second |
| `src/scoring/computeScore.ts` | Formula only — change here only if the math itself changes |
| `src/scoring/difficultyReferenceRuns.ts` | **Common** vs **fast** reference `(solvedCount, elapsedMs)` per variant × difficulty for ordering tests |
| `src/scoring/calibrationAnchors.ts` | Real-world band checks (10k–100k, killer elite >100k, easy slow ceiling) |
| `src/scoring/difficultyOrdering.test.ts` | Ladder + one-tier-fast rules (classic **and** killer) |
| `src/scoring/calibration.test.ts` | Asserts each anchor’s min/max score |

### Suggested recalibration workflow

1. Adjust **`constants.ts`** (or reference runs if only “what counts as fast” changed).
2. Run:

   ```bash
   npm test -- --run src/scoring/
   ```

3. If **ordering** fails: prefer tweaking `PAR_SECONDS_PER_CELL_BY_DIFFICULTY` and `DIFFICULTY_SCORE_MULT` before raising `TIME_MULT_MAX` (caps easy speed-farming).
4. If **band** fails (`calibration.test.ts`): tweak `POINTS_PER_CELL` / exponent / fine per second, or update anchors in `calibrationAnchors.ts` when playtest times shift.
5. If **killer medium fast** barely fails ordering (scores within a few points): nudge reference times in `difficultyReferenceRuns.ts` slightly — that file documents assumed shapes, not live telemetry.

After a formula change, **stored leaderboard and history scores** are not automatically migrated; only new wins use the new scale unless you add a one-off rescoring path from stored `solvedCount`, `elapsedMs`, `gameVariant`, and `difficulty`.

---

## Clue counts (typical solved cells)

Used when picking `solvedCount` in anchors (actual games vary randomly in range).

| Variant | Difficulty | Givens (approx.) | User solves (approx.) |
|---------|------------|--------------------|------------------------|
| Classic | Easy       | 40–46              | 35–41                  |
| Classic | Medium     | 32–39              | 42–49                  |
| Classic | Hard       | 24–31              | 50–57                  |
| Classic | Extreme    | 17–23              | 58–64                  |
| Killer  | Easy       | 24–31              | 50–57                  |
| Killer  | Medium     | 17–23              | 58–64                  |
| Killer  | Hard       | 10–16              | 65–71                  |
| Killer  | Extreme    | 0                  | 81                     |

Source of truth for ranges: `src/engine/constants.ts` (`DIFFICULTY_CLUE_RANGES`, `KILLER_DIFFICULTY_CLUE_RANGES`).

---

## Win UI and history

On win, the modal shows breakdown: solves, base, time multiplier, and time fine line when non-zero (`GameWonModal`). Compare **solves** across runs, not only the clock — same difficulty and similar time can differ by thousands of points if the generator gave more givens.

Match history stores a `score` snapshot plus `solvedCount` and `elapsedMs` for possible future rescoring.

---

## Related docs

- [GAME.md](GAME.md) — app overview  
- [SUPABASE.md](SUPABASE.md) — cloud leaderboard and history  