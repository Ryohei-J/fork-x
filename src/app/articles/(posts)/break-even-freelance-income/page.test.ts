import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { calcFreelanceTakeHome, simulate, type SimulatorInput } from "../../../../lib/calculator";
import { calcBreakEvenRevenue } from "../../../../lib/calculator/breakEven";

const article = readFileSync("src/app/articles/(posts)/break-even-freelance-income/page.mdx", "utf8");

function breakEven(salary: number, conditions: Partial<SimulatorInput> = {}) {
  const input: SimulatorInput = {
    employeeAmount: salary * 10_000,
    employeeMode: "annual",
    freelanceAmount: 0,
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
    ...conditions,
  };
  const employee = simulate(input).employee;
  const revenue = calcBreakEvenRevenue(employee.takeHomePay, input)!;
  return {
    employee,
    revenue: revenue / 10_000,
    freelance: calcFreelanceTakeHome(revenue, input),
    benefitAdjustedRate: simulate(input).benefitAdjustedRate!,
  };
}

const format = (value: number, digits = 1) =>
  value.toLocaleString("ja-JP", { maximumFractionDigits: digits });

function row(label: string, salary: number, conditions?: Partial<SimulatorInput>) {
  const { revenue } = breakEven(salary, conditions);
  return `| ${label} | ${format(revenue)}万円 | ${format(revenue / salary, 2)}倍 | 約${format(revenue / 12)}万円 |`;
}

test.each([300, 400, 500, 600, 700, 800, 1000, 1200, 1500])("年収%i万円の行が計算と一致する", (salary) => {
  expect(article).toContain(row(`${format(salary)}万円`, salary));
});

test.each<[string, Partial<SimulatorInput>]>([
  ["0%", { expenseRate: 0 }],
  ["10%", { expenseRate: 0.1 }],
  ["20%", { expenseRate: 0.2 }],
  ["30%", { expenseRate: 0.3 }],
  ["白色申告", { taxFilingType: "white" }],
  ["消費税の2割特例", { consumptionTaxType: "twentyPercent" }],
  ["消費税の簡易課税", { consumptionTaxType: "simplified" }],
  ["40歳（介護保険料あり）", { age: 40 }],
])("条件「%s」の行が計算と一致する", (label, conditions) => {
  expect(article).toContain(row(label, 600, conditions));
});

test("年収600万円の内訳が計算と一致する", () => {
  const { employee, freelance } = breakEven(600);
  const items = [
    ["必要経費", "expenses"],
    ["社会保険料", "socialInsurance"],
    ["所得税", "incomeTax"],
    ["住民税", "residentTax"],
  ] as const;
  for (const [label, key] of items) {
    const diff = (freelance[key] - employee[key]) / 10_000;
    expect(article).toContain(
      `| ${label} | ${format(employee[key] / 10_000)}万円 | ${format(freelance[key] / 10_000)}万円 | ${diff > 0 ? "+" : ""}${format(diff)}万円 |`
    );
  }
});

test("有給休暇と空白期間を含めた月額が計算と一致する", () => {
  const { revenue } = breakEven(600);
  expect(article).toContain(`約${format(revenue / 11)}万円に上がります`);
  expect(article).toContain(`月額は約${format(revenue / 10)}万円必要です`);
  expect(article).toContain(`約${format((revenue / 11) * 12, 0)}万円で、年収の約${format((revenue / 11) * 12 / 600, 2)}倍`);
});

test.each([300, 400, 500, 600, 700, 800, 1000, 1200, 1500])(
  "年収%i万円の、待遇を含めた月額の行と目安が計算と一致する",
  (salary) => {
    const { base, additions, total } = breakEven(salary).benefitAdjustedRate;
    const [baseRate, leaveRate, totalRate] = [base, base + additions.paidLeave, total].map(
      (yen) => yen / 10_000
    );
    expect(article).toContain(
      `| ${format(salary)}万円 | ${format(baseRate)}万円 | ${format(leaveRate)}万円 | ${format(totalRate)}万円 | ${format((totalRate * 12) / salary, 2)}倍 |`
    );
    expect(salary / 10).toBeGreaterThan(baseRate);
    expect(salary / 9).toBeGreaterThan(leaveRate);
    expect(salary / 8).toBeGreaterThan(totalRate);
  }
);

test("厚生年金の増加額が計算と一致する", () => {
  const { pensionIncreasePerYear } = breakEven(600).benefitAdjustedRate;
  expect(article).toContain(`年約${format(pensionIncreasePerYear / 10_000)}万円です`);
  expect(article).toContain(`約${format((pensionIncreasePerYear * 20) / 10_000, 0)}万円の差になります`);
});
