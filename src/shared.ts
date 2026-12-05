/** Error thrown when an input is outside the range the score allows. */
export class ScoreInputError extends RangeError {
  constructor(message: string) {
    super(message);
    this.name = "ScoreInputError";
  }
}

/** Area score used by both PASI and EASI (0 to 6). */
export type AreaScore = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Converts the percentage of a body region that is affected (0 to 100)
 * into the 0 to 6 area score shared by PASI and EASI.
 *
 * 0 = 0% | 1 = 1-9% | 2 = 10-29% | 3 = 30-49% | 4 = 50-69% | 5 = 70-89% | 6 = 90-100%
 *
 * Any involvement above 0% and below 10% scores 1.
 */
export function areaScoreFromPercent(percent: number): AreaScore {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new ScoreInputError(
      `Affected area must be a percentage between 0 and 100 (received ${percent}).`
    );
  }
  if (percent === 0) return 0;
  if (percent < 10) return 1;
  if (percent < 30) return 2;
  if (percent < 50) return 3;
  if (percent < 70) return 4;
  if (percent < 90) return 5;
  return 6;
}

/**
 * Percentage improvement from baseline, as used for PASI 75/90/100 and EASI 75.
 * A negative result means the score got worse.
 */
export function percentImprovement(baseline: number, current: number): number {
  if (!Number.isFinite(baseline) || baseline <= 0) {
    throw new ScoreInputError(
      `Baseline score must be greater than 0 (received ${baseline}).`
    );
  }
  if (!Number.isFinite(current) || current < 0) {
    throw new ScoreInputError(
      `Current score must be 0 or greater (received ${current}).`
    );
  }
  return round1(((baseline - current) / baseline) * 100);
}

/** True when the improvement from baseline reaches the threshold (e.g. 75 for PASI 75). */
export function achievedResponse(
  baseline: number,
  current: number,
  thresholdPercent: number
): boolean {
  if (!Number.isFinite(thresholdPercent) || thresholdPercent <= 0 || thresholdPercent > 100) {
    throw new ScoreInputError(
      `Threshold must be a percentage above 0 and up to 100 (received ${thresholdPercent}).`
    );
  }
  percentImprovement(baseline, current); // validates baseline and current
  // Compare the unrounded value so a 74.96% improvement is not counted as 75.
  const exact = Number((((baseline - current) / baseline) * 100).toPrecision(12));
  return exact >= thresholdPercent;
}

/** Rounds to one decimal place, avoiding floating-point artefacts (0.45 -> 0.5). */
export function round1(value: number): number {
  return Math.round(Number((value * 10).toPrecision(12))) / 10;
}

/** Rounds to two decimal places, avoiding floating-point artefacts. */
export function round2(value: number): number {
  return Math.round(Number((value * 100).toPrecision(12))) / 100;
}

export function assertInSet(
  value: number,
  allowed: readonly number[],
  label: string
): void {
  if (!allowed.includes(value)) {
    throw new ScoreInputError(
      `${label} must be one of ${allowed.join(", ")} (received ${value}).`
    );
  }
}
