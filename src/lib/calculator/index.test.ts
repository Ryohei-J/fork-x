import { describe, expect, it } from "vitest";
import { convertAmount, simulate } from "./index";
import type { SimulatorInput } from "./types";

describe("simulate", () => {
  it("正社員とフリーランスで異なる金額を独立して計算する", () => {
    const result = simulate({
      employeeAmount: 5_000_000,
      employeeMode: "annual",
      freelanceAmount: 7_000_000,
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
    });

    expect(result.employee.grossIncome).toBe(5_000_000);
    expect(result.freelance.grossIncome).toBe(7_000_000);
  });

  it("正社員とフリーランスで異なる入力単位（年収/月額）を独立して指定できる", () => {
    const mixed = simulate({
      employeeAmount: 500_000,
      employeeMode: "monthly",
      freelanceAmount: 7_000_000,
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
    });

    expect(mixed.employee.grossIncome).toBe(6_000_000);
    expect(mixed.freelance.grossIncome).toBe(7_000_000);
  });

  it("月額入力の場合は12倍して年額として計算する", () => {
    const monthly = simulate({
      employeeAmount: 500_000,
      employeeMode: "monthly",
      freelanceAmount: 500_000,
      freelanceMode: "monthly",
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
    });
    const annual = simulate({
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
    });

    expect(monthly.employee.grossIncome).toBe(annual.employee.grossIncome);
    expect(monthly.freelance.grossIncome).toBe(annual.freelance.grossIncome);
    expect(monthly.employee.takeHomePay).toBe(annual.employee.takeHomePay);
    expect(monthly.freelance.takeHomePay).toBe(annual.freelance.takeHomePay);
  });

  it("稼働月数は、フリーランスの月額報酬を年額にするときだけ使う", () => {
    const input: SimulatorInput = {
      employeeAmount: 500_000,
      employeeMode: "monthly",
      freelanceAmount: 600_000,
      freelanceMode: "monthly",
      workingMonths: 10,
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

    const monthly = simulate(input);
    expect(monthly.freelance.grossIncome).toBe(6_000_000);
    expect(monthly.employee.grossIncome).toBe(6_000_000);

    const annual = simulate({ ...input, freelanceAmount: 6_000_000, freelanceMode: "annual" });
    expect(annual).toEqual(monthly);
  });

  it("経費率が異なるとフリーランスの手取りに反映される", () => {
    const result = simulate({
      employeeAmount: 6_000_000,
      employeeMode: "annual",
      freelanceAmount: 6_000_000,
      freelanceMode: "annual",
      workingMonths: 12,
      dependents: 0,
      expenseRate: 0.2,
      fixedMonthlyExpense: 0,
      taxFilingType: "blue",
      age: 30,
      consumptionTaxType: "exempt",
      paidLeaveDays: 20,
      retirementContribution: 0,
      otherBenefits: 0,
    });

    expect(result.freelance.expenses).toBe(1_200_000);
  });
});

describe("simulate の breakEvenRevenue", () => {
  it("その報酬を入力すると、フリーランスの手取りが正社員以上になる", () => {
    const input: SimulatorInput = {
      employeeAmount: 6_000_000,
      employeeMode: "annual",
      freelanceAmount: 6_000_000,
      freelanceMode: "annual",
      workingMonths: 12,
      dependents: 1,
      expenseRate: 0.2,
      fixedMonthlyExpense: 0,
      taxFilingType: "white",
      age: 42,
      consumptionTaxType: "exempt",
      paidLeaveDays: 20,
      retirementContribution: 0,
      otherBenefits: 0,
    };
    const { employee, breakEvenRevenue } = simulate(input);
    const atBreakEven = simulate({ ...input, freelanceAmount: breakEvenRevenue! });

    expect(atBreakEven.freelance.takeHomePay).toBeGreaterThanOrEqual(employee.takeHomePay);
    expect(atBreakEven.freelance.takeHomePay - employee.takeHomePay).toBeLessThan(10_000);
  });
});

describe("convertAmount", () => {
  it("年額と月額を切り替えると金額を換算する", () => {
    expect(convertAmount(6_000_000, "annual", "monthly", 12)).toBe(500_000);
    expect(convertAmount(500_000, "monthly", "annual", 12)).toBe(6_000_000);
  });

  it("同じ入力単位なら金額を変えない", () => {
    expect(convertAmount(6_000_000, "annual", "annual", 12)).toBe(6_000_000);
    expect(convertAmount(500_000, "monthly", "monthly", 12)).toBe(500_000);
  });

  it("12で割り切れない年額も、月額に切り替えて戻すと元の金額になる", () => {
    const monthly = convertAmount(5_000_000, "annual", "monthly", 12);
    expect(convertAmount(monthly, "monthly", "annual", 12)).toBe(5_000_000);
  });

  it("稼働月数が12か月未満なら、その月数で換算する", () => {
    expect(convertAmount(6_000_000, "annual", "monthly", 10)).toBe(600_000);
    expect(convertAmount(600_000, "monthly", "annual", 10)).toBe(6_000_000);
    const monthly = convertAmount(5_000_000, "annual", "monthly", 7);
    expect(convertAmount(monthly, "monthly", "annual", 7)).toBe(5_000_000);
  });
});
