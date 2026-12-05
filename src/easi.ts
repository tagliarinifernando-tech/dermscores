import { AreaScore, ScoreInputError, assertInSet, round2 } from "./shared.js";

/**
 * EASI - Eczema Area and Severity Index.
 *
 * Reference: Hanifin JM, Thurston M, Omoto M, et al. The eczema area and
 * severity index (EASI): assessment of reliability in atopic dermatitis.
 * Exp Dermatol. 2001;10(1):11-18.
 *
 * EASI = sum over regions of:
 *   weight x (erythema + edema/papulation + excoriation + lichenification) x area score
 * Range 0 to 72.
 *
 * Region weights depend on age:
 *   8 years and older: head/neck 0.1, upper limbs 0.2, trunk 0.3, lower limbs 0.4
 *   under 8 years:     head/neck 0.2, upper limbs 0.2, trunk 0.3, lower limbs 0.3
 */

export type EasiRegion = "headNeck" | "upperLimbs" | "trunk" | "lowerLimbs";

/** Each sign is graded 0 (none) to 3 (severe). Half points are allowed. */
export type EasiSeverity = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3;

export type EasiAgeGroup = "8-and-over" | "under-8";

export interface EasiRegionInput {
  erythema: EasiSeverity;
  edemaPapulation: EasiSeverity;
  excoriation: EasiSeverity;
  lichenification: EasiSeverity;
  /** Area score 0 to 6. Use `areaScoreFromPercent` to convert from a percentage. */
  area: AreaScore;
}

export type EasiInput = Record<EasiRegion, EasiRegionInput> & {
  /**
   * Required. "under-8" (0 to 7 years) uses the paediatric weights,
   * "8-and-over" the adult weights. There is no default, so adult weights
   * are never applied to a child by omission.
   */
  ageGroup: EasiAgeGroup;
};

export type EasiSeverityBand =
  | "clear"
  | "almost-clear"
  | "mild"
  | "moderate"
  | "severe"
  | "very-severe";

export interface EasiResult {
  /** Total EASI, 0 to 72, with two decimal places (exact). */
  score: number;
  /** Contribution of each region to the total. */
  regions: Record<EasiRegion, number>;
  /** Severity strata from Leshem et al., 2015. */
  band: EasiSeverityBand;
  reference: string;
}

export const EASI_WEIGHTS: Readonly<
  Record<EasiAgeGroup, Readonly<Record<EasiRegion, number>>>
> = {
  "8-and-over": { headNeck: 0.1, upperLimbs: 0.2, trunk: 0.3, lowerLimbs: 0.4 },
  "under-8": { headNeck: 0.2, upperLimbs: 0.2, trunk: 0.3, lowerLimbs: 0.3 },
};

export const EASI_REFERENCE =
  "Hanifin JM, et al. Exp Dermatol. 2001;10(1):11-18.";

const REGIONS: readonly EasiRegion[] = ["headNeck", "upperLimbs", "trunk", "lowerLimbs"];
const SEVERITY = [0, 0.5, 1, 1.5, 2, 2.5, 3] as const;
const AREA = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * Severity strata for EASI.
 * Reference: Leshem YA, Hajar T, Hanifin JM, Simpson EL. What the Eczema Area
 * and Severity Index score tells us about the severity of atopic dermatitis:
 * an interpretability study. Br J Dermatol. 2015;172(5):1353-1357.
 *
 * 0 clear | 0.1-1.0 almost clear | 1.1-7.0 mild | 7.1-21.0 moderate
 * 21.1-50.0 severe | 50.1-72.0 very severe
 */
export function easiSeverityBand(score: number): EasiSeverityBand {
  if (!Number.isFinite(score) || score < 0 || score > 72) {
    throw new RangeError(`EASI must be between 0 and 72 (received ${score}).`);
  }
  if (score === 0) return "clear";
  if (score <= 1) return "almost-clear";
  if (score <= 7) return "mild";
  if (score <= 21) return "moderate";
  if (score <= 50) return "severe";
  return "very-severe";
}

export function easi(input: EasiInput): EasiResult {
  const ageGroup = input.ageGroup;
  if (ageGroup !== "8-and-over" && ageGroup !== "under-8") {
    throw new ScoreInputError(
      `ageGroup is required and must be "8-and-over" or "under-8" (received ${String(ageGroup)}).`
    );
  }
  const weights = EASI_WEIGHTS[ageGroup];

  const regions = {} as Record<EasiRegion, number>;
  let total = 0;

  for (const region of REGIONS) {
    const r = input[region];
    if (!r) {
      throw new RangeError(`Missing EASI region: ${region}.`);
    }
    assertInSet(r.erythema, SEVERITY, `${region}.erythema`);
    assertInSet(r.edemaPapulation, SEVERITY, `${region}.edemaPapulation`);
    assertInSet(r.excoriation, SEVERITY, `${region}.excoriation`);
    assertInSet(r.lichenification, SEVERITY, `${region}.lichenification`);
    assertInSet(r.area, AREA, `${region}.area`);

    const value =
      weights[region] *
      (r.erythema + r.edemaPapulation + r.excoriation + r.lichenification) *
      r.area;
    regions[region] = round2(value);
    total += value;
  }

  // Two decimal places keep EASI exact: weights (0.1-0.4) x half-point sums x
  // integer area scores are always multiples of 0.05, so no rounding is lost
  // and the band is assigned from the exact score.
  const score = round2(total);
  return { score, regions, band: easiSeverityBand(score), reference: EASI_REFERENCE };
}
