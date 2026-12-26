import { describe, expect, it } from "vitest";
import { calcBreakEvenRevenue } from "./breakEven";
import { calcFreelanceTakeHome } from "./freelance";
import type { FreelanceConditions } from "./types";

const STEP = 10_000;

const BASE: FreelanceConditions = {
  dependents: 0,
  expenseRate: 0.1,
  fixedMonthlyExpense: 0,
  taxFilingType: "blue",
  age: 30,
  consumptionTaxType: "exempt",
};

/** 1万円ずつ総当たりで、手取りが目標以上になる最小の報酬を求める */
function searchExhaustively(target: number, conditions: FreelanceConditions): number {
  let revenue = 0;
  while (calcFreelanceTakeHome(revenue, conditions).takeHomePay < target) {
    revenue += STEP;
  }
  return revenue;
}

describe("calcBreakEvenRevenue", () => {
  it("目標の手取りに届く最小の報酬を1万円単位で返す", () => {
    const revenue = calcBreakEvenRevenue(4_658_110, BASE);
    expect(revenue).not.toBeNull();
    const takeHome = (r: number) => calcFreelanceTakeHome(r, BASE).takeHomePay;
    expect(revenue! % STEP).toBe(0);
    expect(takeHome(revenue!)).toBeGreaterThanOrEqual(4_658_110);
    expect(takeHome(revenue! - STEP)).toBeLessThan(4_658_110);
  });

  it.each<Partial<FreelanceConditions>>([
    {},
    { dependents: 2, age: 45 },
    { expenseRate: 0, taxFilingType: "white" },
    { dependents: 3, expenseRate: 0.35, taxFilingType: "white", age: 50 },
    { expenseRate: 0.125, age: 65 },
    { consumptionTaxType: "twentyPercent" },
    { fixedMonthlyExpense: 50_000 },
    { fixedMonthlyExpense: 123_456, expenseRate: 0, consumptionTaxType: "simplified" },
    { consumptionTaxType: "simplified", dependents: 1, age: 45 },
  ])("控除や軽減の段差をまたいでも総当たりの結果と一致する（%o）", (overrides) => {
    const conditions = { ...BASE, ...overrides };
    for (let target = 0; target <= 12_000_000; target += 97_531) {
      expect(calcBreakEvenRevenue(target, conditions)).toBe(searchExhaustively(target, conditions));
    }
  });

  it("経費率100%では手取りが増えないため null を返す", () => {
    expect(calcBreakEvenRevenue(4_000_000, { ...BASE, expenseRate: 1 })).toBeNull();
  });

  it("入力できる金額の上限（10億円）を超える報酬が必要なら null を返す", () => {
    expect(calcBreakEvenRevenue(900_000_000, BASE)).toBeNull();
    expect(calcBreakEvenRevenue(4_000_000, { ...BASE, expenseRate: 0.999 })).toBeNull();
  });
});
