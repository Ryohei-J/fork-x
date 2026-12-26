import { calcFreelanceTakeHome } from "./freelance";
import type { TaxFilingType } from "./types";
import { MAX_AMOUNT } from "./validation";

const REVENUE_STEP = 10_000;

/**
 * フリーランスの手取りが targetTakeHome 以上になる最小の年間報酬を、1万円単位で求める。
 * 経費率が高すぎるなどで、入力できる金額の上限までに届かない場合は null を返す。
 *
 * 手取りは控除や軽減の段差で下がることがあるため、二分探索は使えない。
 * 報酬が1円増えても手取りは (1 - 経費率) 円までしか増えないので、
 * 不足額をその割合で割った分だけ進めれば、最小の報酬を飛び越さずに近づける。
 */
export function calcBreakEvenRevenue(
  targetTakeHome: number,
  dependents: number,
  expenseRate: number,
  taxFilingType: TaxFilingType,
  age: number
): number | null {
  const maxGainPerYen = 1 - expenseRate;
  if (maxGainPerYen <= 0) return null;

  let revenue = 0;
  while (revenue <= MAX_AMOUNT) {
    const { takeHomePay } = calcFreelanceTakeHome(
      revenue,
      dependents,
      expenseRate,
      taxFilingType,
      age
    );
    const shortfall = targetTakeHome - takeHomePay;
    if (shortfall <= 0) return revenue;
    const steps = Math.floor(shortfall / maxGainPerYen / REVENUE_STEP);
    revenue += Math.max(1, steps) * REVENUE_STEP;
  }
  return null;
}
