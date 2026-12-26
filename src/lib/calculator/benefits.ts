import { calcBreakEvenRevenue } from "./breakEven";
import {
  EMPLOYEE_PENSION_BENEFIT_RATE,
  EMPLOYEE_PENSION_RATE,
  PENSION_RECEIVING_YEARS,
  WORKING_DAYS_PER_YEAR,
} from "./constants";
import type { BenefitAdjustedRate, EmployeeBreakdown, SimulatorInput } from "./types";

/** 正社員として1年働くと増える、老齢厚生年金の年額 */
function calcPensionIncrease(employeePension: number): number {
  return (employeePension / EMPLOYEE_PENSION_RATE) * EMPLOYEE_PENSION_BENEFIT_RATE;
}

/**
 * 正社員の待遇まで含めて同じ条件になる、フリーランスの月額報酬を求める。
 * 手取りを揃える月額から始め、待遇を1つずつ足したときに増える月額を内訳とする。
 * 会社負担の社会保険料は加えない。保険料の差は手取りに、年金の差は将来の受取額に表れており、二重になるため。
 */
export function calcBenefitAdjustedRate(
  employee: EmployeeBreakdown,
  input: SimulatorInput
): BenefitAdjustedRate | null {
  const pensionIncreasePerYear = Math.round(calcPensionIncrease(employee.employeePension));
  const monthsAfterLeave = input.workingMonths * (1 - input.paidLeaveDays / WORKING_DAYS_PER_YEAR);

  const targets = {
    pension: pensionIncreasePerYear * PENSION_RECEIVING_YEARS,
    retirement: input.retirementContribution,
    other: input.otherBenefits,
  };

  let targetTakeHome = employee.takeHomePay;
  const baseRevenue = calcBreakEvenRevenue(targetTakeHome, input);
  if (baseRevenue === null) return null;

  const base = baseRevenue / input.workingMonths;
  let total = baseRevenue / monthsAfterLeave;
  const additions = { paidLeave: total - base, pension: 0, retirement: 0, other: 0 };

  for (const key of ["pension", "retirement", "other"] as const) {
    targetTakeHome += targets[key];
    const revenue = calcBreakEvenRevenue(targetTakeHome, input);
    if (revenue === null) return null;
    additions[key] = revenue / monthsAfterLeave - total;
    total = revenue / monthsAfterLeave;
  }

  return { base, additions, total, pensionIncreasePerYear };
}
