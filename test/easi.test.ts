import { describe, expect, it } from "vitest";
import { easi, easiSeverityBand, areaScoreFromPercent, EasiInput, ScoreInputError } from "../src/index.js";

const clear = { erythema: 0, edemaPapulation: 0, excoriation: 0, lichenification: 0, area: 0 } as const;
const max = { erythema: 3, edemaPapulation: 3, excoriation: 3, lichenification: 3, area: 6 } as const;

const example: EasiInput = {
  ageGroup: "8-and-over",
  headNeck: { erythema: 2, edemaPapulation: 1, excoriation: 2, lichenification: 1, area: 2 },
  upperLimbs: { erythema: 2, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 3 },
  trunk: { erythema: 1, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 2 },
  lowerLimbs: { erythema: 2, edemaPapulation: 2, excoriation: 2, lichenification: 2, area: 4 },
};

describe("easi", () => {
  it("returns 0 and 'clear' for clear skin", () => {
    const r = easi({ ageGroup: "8-and-over", headNeck: clear, upperLimbs: clear, trunk: clear, lowerLimbs: clear });
    expect(r.score).toBe(0);
    expect(r.band).toBe("clear");
  });

  it("returns 72 for maximum involvement in both age groups", () => {
    const all = { headNeck: max, upperLimbs: max, trunk: max, lowerLimbs: max };
    expect(easi({ ...all, ageGroup: "8-and-over" }).score).toBe(72);
    expect(easi({ ...all, ageGroup: "under-8" }).score).toBe(72);
  });

  it("computes a worked example for 8 years and older", () => {
    // head:  0.1 x 6 x 2 = 1.2
    // upper: 0.2 x 5 x 3 = 3.0
    // trunk: 0.3 x 4 x 2 = 2.4
    // lower: 0.4 x 8 x 4 = 12.8
    const r = easi(example);
    expect(r.regions).toEqual({ headNeck: 1.2, upperLimbs: 3, trunk: 2.4, lowerLimbs: 12.8 });
    expect(r.score).toBe(19.4);
    expect(r.band).toBe("moderate");
  });

  it("uses paediatric weights under 8 years", () => {
    // head:  0.2 x 6 x 2 = 2.4
    // lower: 0.3 x 8 x 4 = 9.6
    const r = easi({ ...example, ageGroup: "under-8" });
    expect(r.regions).toEqual({ headNeck: 2.4, upperLimbs: 3, trunk: 2.4, lowerLimbs: 9.6 });
    expect(r.score).toBe(17.4);
  });

  it("accepts half points", () => {
    const half = { ...clear, erythema: 1.5, area: 1 } as const;
    // trunk: 0.3 x 1.5 x 1 = 0.45 (kept with two decimals)
    const r = easi({ ageGroup: "8-and-over", headNeck: clear, upperLimbs: clear, trunk: half, lowerLimbs: clear });
    expect(r.score).toBe(0.45);
    expect(r.band).toBe("almost-clear");
  });

  it("rejects out-of-range values", () => {
    const bad = { ...clear, lichenification: 4 } as any;
    expect(() => easi({ ageGroup: "8-and-over", headNeck: bad, upperLimbs: clear, trunk: clear, lowerLimbs: clear })).toThrow(
      /headNeck\.lichenification/
    );
  });
});

describe("easi requires the age group", () => {
  it("throws ScoreInputError when ageGroup is missing", () => {
    const noAge = { headNeck: clear, upperLimbs: clear, trunk: clear, lowerLimbs: clear } as any;
    expect(() => easi(noAge)).toThrow(ScoreInputError);
    expect(() => easi(noAge)).toThrow(/ageGroup is required/);
  });

  it("throws ScoreInputError for an invalid ageGroup", () => {
    expect(() => easi({ ...example, ageGroup: "adult" } as any)).toThrow(ScoreInputError);
  });
});

describe("easi keeps two decimals", () => {
  it("reports 7.05 exactly and classifies it as moderate", () => {
    // headNeck:   0.1 x 0.5 x 1 = 0.05
    // lowerLimbs: 0.4 x 3.5 x 5 = 7.00
    // total 7.05 (above 7.0) -> moderate
    const lower = { erythema: 1, edemaPapulation: 1, excoriation: 1, lichenification: 0.5, area: 5 } as const;
    const head = { erythema: 0.5, edemaPapulation: 0, excoriation: 0, lichenification: 0, area: 1 } as const;
    const r = easi({ ageGroup: "8-and-over", headNeck: head, upperLimbs: clear, trunk: clear, lowerLimbs: lower });
    expect(r.score).toBe(7.05);
    expect(r.band).toBe("moderate");
  });
});

describe("easiSeverityBand", () => {
  it("follows the Leshem 2015 strata at each boundary", () => {
    expect(easiSeverityBand(0)).toBe("clear");
    expect(easiSeverityBand(0.1)).toBe("almost-clear");
    expect(easiSeverityBand(1)).toBe("almost-clear");
    expect(easiSeverityBand(1.1)).toBe("mild");
    expect(easiSeverityBand(7)).toBe("mild");
    expect(easiSeverityBand(7.1)).toBe("moderate");
    expect(easiSeverityBand(21)).toBe("moderate");
    expect(easiSeverityBand(21.1)).toBe("severe");
    expect(easiSeverityBand(50)).toBe("severe");
    expect(easiSeverityBand(50.1)).toBe("very-severe");
    expect(easiSeverityBand(72)).toBe("very-severe");
  });
});

describe("areaScoreFromPercent", () => {
  it("maps percentages to the 0-6 area score", () => {
    expect(areaScoreFromPercent(0)).toBe(0);
    expect(areaScoreFromPercent(0.5)).toBe(1);
    expect(areaScoreFromPercent(9)).toBe(1);
    expect(areaScoreFromPercent(10)).toBe(2);
    expect(areaScoreFromPercent(29)).toBe(2);
    expect(areaScoreFromPercent(30)).toBe(3);
    expect(areaScoreFromPercent(49)).toBe(3);
    expect(areaScoreFromPercent(50)).toBe(4);
    expect(areaScoreFromPercent(69)).toBe(4);
    expect(areaScoreFromPercent(70)).toBe(5);
    expect(areaScoreFromPercent(89)).toBe(5);
    expect(areaScoreFromPercent(90)).toBe(6);
    expect(areaScoreFromPercent(100)).toBe(6);
  });

  it("rejects values outside 0-100", () => {
    expect(() => areaScoreFromPercent(-1)).toThrow();
    expect(() => areaScoreFromPercent(101)).toThrow();
  });
});
