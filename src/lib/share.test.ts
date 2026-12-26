import { describe, expect, it } from "vitest";
import type { SimulatorInput } from "./calculator/types";
import { decodeSharedInput, encodeSharedInput } from "./share";

const DEFAULTS: SimulatorInput = {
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

describe("共有URLの条件", () => {
  it("書き出した条件を読み込むと、端数を含めて元の入力に戻る", () => {
    const input: SimulatorInput = {
      employeeAmount: 5_000_000 / 12,
      employeeMode: "monthly",
      freelanceAmount: 700_000,
      freelanceMode: "monthly",
      workingMonths: 10,
      dependents: 2,
      expenseRate: 0.125,
      fixedMonthlyExpense: 35_000,
      taxFilingType: "white",
      age: 45,
      consumptionTaxType: "simplified",
      paidLeaveDays: 12.5,
      retirementContribution: 240_000,
      otherBenefits: 60_000,
    };
    expect(decodeSharedInput(encodeSharedInput(input), DEFAULTS)).toEqual(input);
  });

  it("ない項目は初期値で補い、知らない項目は無視する", () => {
    expect(decodeSharedInput("employeeAmount=8000000&unknown=1", DEFAULTS)).toEqual({
      ...DEFAULTS,
      employeeAmount: 8_000_000,
    });
  });

  it.each([
    "",
    "age=40",
    "employeeAmount=",
    "employeeAmount=abc",
    "employeeAmount=-1",
    "employeeAmount=1e99",
    "employeeAmount=8000000&workingMonths=0",
    "employeeAmount=8000000&employeeMode=weekly",
    "employeeAmount=8000000&consumptionTaxType=toString",
    "employeeAmount=8000000&taxFilingType=<script>",
  ])("条件として読めない %j は null を返す", (text) => {
    expect(decodeSharedInput(text, DEFAULTS)).toBeNull();
  });
});
