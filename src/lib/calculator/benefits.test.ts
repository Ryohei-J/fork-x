import { describe, expect, it } from "vitest";
import { calcFreelanceTakeHome, simulate, type SimulatorInput } from "./index";

const INPUT: SimulatorInput = {
  employeeAmount: 6_000_000,
  employeeMode: "annual",
  freelanceAmount: 6_000_000,
  freelanceMode: "annual",
  workingMonths: 12,
  dependents: 0,
  expenseRate: 0.1,
  fixedMonthlyExpense: 0,
  taxFilingType: "blue",
  age: 30,
  consumptionTaxType: "exempt",
  paidLeaveDays: 20,
  retirementContribution: 0,
  otherBenefits: 0,
};

const adjustedRate = (conditions: Partial<SimulatorInput> = {}) =>
  simulate({ ...INPUT, ...conditions }).benefitAdjustedRate!;

describe("待遇を含めた月額報酬", () => {
  it("厚生年金の増加額は、年収600万円なら年約3.3万円（600万円 × 5.481/1000）", () => {
    expect(adjustedRate().pensionIncreasePerYear).toBe(32_886);
  });

  it("手取りを揃える月額は、待遇を含めない損益分岐の月額と同じ", () => {
    const result = simulate({ ...INPUT, workingMonths: 10 });
    expect(result.benefitAdjustedRate!.base).toBe(result.breakEvenRevenue! / 10);
  });

  it("有給20日は、12か月の稼働を11か月に減らすのと同じ", () => {
    const { base, additions } = adjustedRate();
    expect(base + additions.paidLeave).toBeCloseTo((base * 12) / 11);
  });

  it("内訳を足すと合計になる", () => {
    const { base, additions, total } = adjustedRate({
      retirementContribution: 200_000,
      otherBenefits: 100_000,
    });
    const sum = Object.values(additions).reduce((a, b) => a + b, base);
    expect(sum).toBeCloseTo(total);
    for (const value of Object.values(additions)) expect(value).toBeGreaterThan(0);
  });

  it("求めた月額で働くと、手取りが正社員の手取りと待遇の合計以上になる", () => {
    const input = { ...INPUT, retirementContribution: 200_000, otherBenefits: 100_000 };
    const { employee, benefitAdjustedRate } = simulate(input);
    const revenue = Math.round(benefitAdjustedRate!.total * 11);
    const target = employee.takeHomePay + 32_886 * 20 + 300_000;
    expect(calcFreelanceTakeHome(revenue, input).takeHomePay).toBeGreaterThanOrEqual(target);
    expect(calcFreelanceTakeHome(revenue - 10_000, input).takeHomePay).toBeLessThan(target);
  });

  it("有給が0日なら、有給による上乗せはない", () => {
    expect(adjustedRate({ paidLeaveDays: 0 }).additions.paidLeave).toBe(0);
  });

  it("稼働月数が1か月でも、月額が正の数になる", () => {
    expect(adjustedRate({ workingMonths: 1, paidLeaveDays: 40 }).total).toBeGreaterThan(0);
  });

  it("経費率が100%なら求められない", () => {
    expect(simulate({ ...INPUT, expenseRate: 1 }).benefitAdjustedRate).toBeNull();
  });
});
