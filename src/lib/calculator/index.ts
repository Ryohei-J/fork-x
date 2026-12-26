import { calcBreakEvenRevenue } from "./breakEven";
import { calcEmployeeTakeHome } from "./employee";
import { calcFreelanceTakeHome } from "./freelance";
import type { IncomeInputMode, SimulationResult, SimulatorInput } from "./types";

export * from "./types";
export { calcEmployeeTakeHome } from "./employee";
export { calcFreelanceTakeHome } from "./freelance";

/** 入力値（年収 or 月報酬）を年額に正規化する */
function toAnnualAmount(amount: number, mode: IncomeInputMode): number {
  return mode === "monthly" ? Math.round(amount * 12) : amount;
}

/** 入力単位（年額/月額）の切り替えに合わせて金額を換算する。月額は端数を残し、年額に戻したときに元の金額になるようにする */
export function convertAmount(amount: number, from: IncomeInputMode, to: IncomeInputMode): number {
  if (from === to) return amount;
  return to === "monthly" ? amount / 12 : toAnnualAmount(amount, from);
}

/** 正社員とフリーランス、それぞれ異なる金額での手取りを概算する */
export function simulate(input: SimulatorInput): SimulationResult {
  const employeeAnnual = toAnnualAmount(input.employeeAmount, input.employeeMode);
  const freelanceAnnual = toAnnualAmount(input.freelanceAmount, input.freelanceMode);

  const employee = calcEmployeeTakeHome(employeeAnnual, input.dependents, input.age);

  return {
    employee,
    freelance: calcFreelanceTakeHome(
      freelanceAnnual,
      input.dependents,
      input.expenseRate,
      input.taxFilingType,
      input.age
    ),
    breakEvenRevenue: calcBreakEvenRevenue(
      employee.takeHomePay,
      input.dependents,
      input.expenseRate,
      input.taxFilingType,
      input.age
    ),
  };
}
