import { describe, expect, it } from "vitest";
import { pasi, PasiInput, achievedResponse, percentImprovement } from "../src/index.js";

const clear = { erythema: 0, induration: 0, desquamation: 0, area: 0 } as const;
const max = { erythema: 4, induration: 4, desquamation: 4, area: 6 } as const;

describe("pasi", () => {
  it("returns 0 for clear skin", () => {
    expect(pasi({ head: clear, upperLimbs: clear, trunk: clear, lowerLimbs: clear }).score).toBe(0);
  });

  it("returns 72 for maximum involvement", () => {
    expect(pasi({ head: max, upperLimbs: max, trunk: max, lowerLimbs: max }).score).toBe(72);
  });

  it("computes a worked example", () => {
    // head:  0.1 x (2+2+2) x 2 = 1.2
    // upper: 0.2 x (3+2+2) x 3 = 4.2
    // trunk: 0.3 x (2+3+2) x 4 = 8.4
    // lower: 0.4 x (3+3+3) x 5 = 18.0
    const input: PasiInput = {
      head: { erythema: 2, induration: 2, desquamation: 2, area: 2 },
      upperLimbs: { erythema: 3, induration: 2, desquamation: 2, area: 3 },
      trunk: { erythema: 2, induration: 3, desquamation: 2, area: 4 },
      lowerLimbs: { erythema: 3, induration: 3, desquamation: 3, area: 5 },
    };
    const result = pasi(input);
    expect(result.regions).toEqual({ head: 1.2, upperLimbs: 4.2, trunk: 8.4, lowerLimbs: 18 });
    expect(result.score).toBe(31.8);
  });

  it("rejects out-of-range values", () => {
    const bad = { ...clear, erythema: 5 } as any;
    expect(() => pasi({ head: bad, upperLimbs: clear, trunk: clear, lowerLimbs: clear })).toThrow(
      /head\.erythema/
    );
    const badArea = { ...clear, area: 7 } as any;
    expect(() => pasi({ head: clear, upperLimbs: clear, trunk: badArea, lowerLimbs: clear })).toThrow(
      /trunk\.area/
    );
  });

  it("rejects a missing region", () => {
    expect(() => pasi({ head: clear, upperLimbs: clear, trunk: clear } as any)).toThrow(/lowerLimbs/);
  });
});

describe("response (PASI 75/90/100)", () => {
  it("computes percentage improvement", () => {
    expect(percentImprovement(20, 5)).toBe(75);
    expect(percentImprovement(20, 25)).toBe(-25);
  });

  it("checks thresholds", () => {
    expect(achievedResponse(20, 5, 75)).toBe(true);
    expect(achievedResponse(20, 5, 90)).toBe(false);
    expect(achievedResponse(20, 0, 100)).toBe(true);
  });

  it("does not round up to a threshold", () => {
    // 74.96% improvement is not PASI 75
    expect(achievedResponse(25, 6.26, 75)).toBe(false);
  });

  it("rejects a baseline of 0", () => {
    expect(() => percentImprovement(0, 0)).toThrow();
  });
});
