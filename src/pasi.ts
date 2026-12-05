import { AreaScore, assertInSet, round1 } from "./shared.js";

/**
 * PASI - Psoriasis Area and Severity Index.
 *
 * Reference: Fredriksson T, Pettersson U. Severe psoriasis - oral therapy
 * with a new retinoid. Dermatologica. 1978;157(4):238-244.
 *
 * PASI = sum over regions of: weight x (erythema + induration + desquamation) x area score
 * Weights: head 0.1, upper limbs 0.2, trunk 0.3, lower limbs 0.4. Range 0 to 72.
 */

export type PasiRegion = "head" | "upperLimbs" | "trunk" | "lowerLimbs";

/** Each sign is graded 0 (none) to 4 (very severe). */
export type PasiSeverity = 0 | 1 | 2 | 3 | 4;

export interface PasiRegionInput {
  erythema: PasiSeverity;
  induration: PasiSeverity;
  desquamation: PasiSeverity;
  /** Area score 0 to 6. Use `areaScoreFromPercent` to convert from a percentage. */
  area: AreaScore;
}

export type PasiInput = Record<PasiRegion, PasiRegionInput>;

export interface PasiResult {
  /** Total PASI, 0 to 72, rounded to one decimal place. */
  score: number;
  /** Contribution of each region to the total. */
  regions: Record<PasiRegion, number>;
  reference: string;
}

export const PASI_WEIGHTS: Readonly<Record<PasiRegion, number>> = {
  head: 0.1,
  upperLimbs: 0.2,
  trunk: 0.3,
  lowerLimbs: 0.4,
};

export const PASI_REFERENCE =
  "Fredriksson T, Pettersson U. Dermatologica. 1978;157(4):238-244.";

const REGIONS: readonly PasiRegion[] = ["head", "upperLimbs", "trunk", "lowerLimbs"];
const SEVERITY = [0, 1, 2, 3, 4] as const;
const AREA = [0, 1, 2, 3, 4, 5, 6] as const;

export function pasi(input: PasiInput): PasiResult {
  const regions = {} as Record<PasiRegion, number>;
  let total = 0;

  for (const region of REGIONS) {
    const r = input[region];
    if (!r) {
      throw new RangeError(`Missing PASI region: ${region}.`);
    }
    assertInSet(r.erythema, SEVERITY, `${region}.erythema`);
    assertInSet(r.induration, SEVERITY, `${region}.induration`);
    assertInSet(r.desquamation, SEVERITY, `${region}.desquamation`);
    assertInSet(r.area, AREA, `${region}.area`);

    const value =
      PASI_WEIGHTS[region] * (r.erythema + r.induration + r.desquamation) * r.area;
    regions[region] = round1(value);
    total += value;
  }

  return { score: round1(total), regions, reference: PASI_REFERENCE };
}
