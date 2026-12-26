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
    ...conditions,
  };
  const employee = simulate(input).employee;
  const revenue = calcBreakEvenRevenue(employee.takeHomePay, input)!;
  return { employee, revenue: revenue / 10_000, freelance: calcFreelanceTakeHome(revenue, input) };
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
  "年収%i万円で「÷10」「÷9」の目安が正社員の手取りを上回る",
  (salary) => {
    const { revenue } = breakEven(salary);
    expect((salary / 10) * 12).toBeGreaterThan(revenue);
    expect((salary / 9) * 11).toBeGreaterThan(revenue);
  }
);
