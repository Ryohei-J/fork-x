import { describe, expect, it } from "vitest";
import { calcBreakEvenRevenue } from "./breakEven";
import { calcFreelanceTakeHome } from "./freelance";
import type { TaxFilingType } from "./types";

const STEP = 10_000;

/** 1万円ずつ総当たりで、手取りが目標以上になる最小の報酬を求める */
function searchExhaustively(
  target: number,
  dependents: number,
  expenseRate: number,
  taxFilingType: TaxFilingType,
  age: number
): number {
  let revenue = 0;
  while (
    calcFreelanceTakeHome(revenue, dependents, expenseRate, taxFilingType, age).takeHomePay < target
  ) {
    revenue += STEP;
  }
  return revenue;
}

describe("calcBreakEvenRevenue", () => {
  it("目標の手取りに届く最小の報酬を1万円単位で返す", () => {
    const revenue = calcBreakEvenRevenue(4_658_110, 0, 0.1, "blue", 30);
    expect(revenue).not.toBeNull();
    const takeHome = (r: number) => calcFreelanceTakeHome(r, 0, 0.1, "blue", 30).takeHomePay;
    expect(revenue! % STEP).toBe(0);
    expect(takeHome(revenue!)).toBeGreaterThanOrEqual(4_658_110);
    expect(takeHome(revenue! - STEP)).toBeLessThan(4_658_110);
  });

  it.each<[number, number, "blue" | "white", number]>([
    [0, 0.1, "blue", 30],
    [2, 0.1, "blue", 45],
    [0, 0, "white", 30],
    [3, 0.35, "white", 50],
    [0, 0.125, "blue", 65],
  ])(
    "控除や軽減の段差をまたいでも総当たりの結果と一致する（扶養%i人・経費率%f・%s・%i歳）",
    (dependents, expenseRate, filing, age) => {
      for (let target = 0; target <= 12_000_000; target += 97_531) {
        expect(calcBreakEvenRevenue(target, dependents, expenseRate, filing, age)).toBe(
          searchExhaustively(target, dependents, expenseRate, filing, age)
        );
      }
    }
  );

  it("経費率100%では手取りが増えないため null を返す", () => {
    expect(calcBreakEvenRevenue(4_000_000, 0, 1, "blue", 30)).toBeNull();
  });

  it("入力できる金額の上限（10億円）を超える報酬が必要なら null を返す", () => {
    expect(calcBreakEvenRevenue(900_000_000, 0, 0.1, "blue", 30)).toBeNull();
    expect(calcBreakEvenRevenue(4_000_000, 0, 0.999, "blue", 30)).toBeNull();
  });
});
