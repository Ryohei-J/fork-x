import { describe, expect, it } from "vitest";
import { validateInput } from "./validation";
import type { SimulatorInput } from "./types";

const VALID_INPUT: SimulatorInput = {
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

describe("validateInput", () => {
  it("正常な入力値ではエラーがない", () => {
    expect(validateInput(VALID_INPUT)).toEqual({});
  });

  it("金額がマイナスならエラーになる", () => {
    const errors = validateInput({ ...VALID_INPUT, employeeAmount: -1 });
    expect(errors.employeeAmount).toBeDefined();
  });

  it("金額がNaNならエラーになる", () => {
    const errors = validateInput({ ...VALID_INPUT, freelanceAmount: NaN });
    expect(errors.freelanceAmount).toBeDefined();
  });

  it("扶養人数が負の値・小数ならエラーになる", () => {
    expect(validateInput({ ...VALID_INPUT, dependents: -1 }).dependents).toBeDefined();
    expect(validateInput({ ...VALID_INPUT, dependents: 1.5 }).dependents).toBeDefined();
  });

  it("経費率が0〜1の範囲外ならエラーになる", () => {
    expect(validateInput({ ...VALID_INPUT, expenseRate: -0.1 }).expenseRate).toBeDefined();
    expect(validateInput({ ...VALID_INPUT, expenseRate: 1.1 }).expenseRate).toBeDefined();
  });

  it("年齢が負の値・小数・範囲外ならエラーになる", () => {
    expect(validateInput({ ...VALID_INPUT, age: -1 }).age).toBeDefined();
    expect(validateInput({ ...VALID_INPUT, age: 30.5 }).age).toBeDefined();
    expect(validateInput({ ...VALID_INPUT, age: 200 }).age).toBeDefined();
  });

  it("稼働月数は1〜12の整数だけを受け付ける", () => {
    for (const workingMonths of [1, 12]) {
      expect(validateInput({ ...VALID_INPUT, workingMonths })).toEqual({});
    }
    for (const workingMonths of [0, 13, 1.5, NaN]) {
      expect(validateInput({ ...VALID_INPUT, workingMonths }).workingMonths).toBeDefined();
    }
  });

  it("毎月の固定費は0以上の数値だけを受け付ける", () => {
    expect(validateInput({ ...VALID_INPUT, fixedMonthlyExpense: 35_000 })).toEqual({});
    for (const fixedMonthlyExpense of [-1, NaN, 1e12]) {
      expect(
        validateInput({ ...VALID_INPUT, fixedMonthlyExpense }).fixedMonthlyExpense
      ).toBeDefined();
    }
  });

  it("有給休暇の日数は0〜40だけを受け付ける", () => {
    for (const paidLeaveDays of [0, 12.5, 40]) {
      expect(validateInput({ ...VALID_INPUT, paidLeaveDays })).toEqual({});
    }
    for (const paidLeaveDays of [-1, 41, NaN]) {
      expect(validateInput({ ...VALID_INPUT, paidLeaveDays }).paidLeaveDays).toBeDefined();
    }
  });

  it.each(["retirementContribution", "otherBenefits"] as const)(
    "%s は0以上の数値だけを受け付ける",
    (key) => {
      expect(validateInput({ ...VALID_INPUT, [key]: 200_000 })).toEqual({});
      for (const value of [-1, NaN, 1e12]) {
        expect(validateInput({ ...VALID_INPUT, [key]: value })[key]).toBeDefined();
      }
    }
  );
});
