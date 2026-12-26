import type { SimulatorInput } from "./types";

export type ValidationErrors = Partial<Record<keyof SimulatorInput, string>>;

export const MAX_AMOUNT = 1_000_000_000; // 10億円（現実的な上限として設定）
const MAX_DEPENDENTS = 20;
const MAX_AGE = 120;
const MAX_PAID_LEAVE_DAYS = 40;

/** シミュレーターの入力値を検証し、フィールドごとのエラーメッセージを返す */
export function validateInput(input: SimulatorInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!Number.isFinite(input.employeeAmount) || input.employeeAmount < 0) {
    errors.employeeAmount = "0以上の数値を入力してください";
  } else if (input.employeeAmount > MAX_AMOUNT) {
    errors.employeeAmount = "金額が大きすぎます";
  }

  if (!Number.isFinite(input.freelanceAmount) || input.freelanceAmount < 0) {
    errors.freelanceAmount = "0以上の数値を入力してください";
  } else if (input.freelanceAmount > MAX_AMOUNT) {
    errors.freelanceAmount = "金額が大きすぎます";
  }

  if (!Number.isInteger(input.workingMonths) || input.workingMonths < 1 || input.workingMonths > 12) {
    errors.workingMonths = "1〜12の整数を入力してください";
  }

  if (
    !Number.isFinite(input.dependents) ||
    !Number.isInteger(input.dependents) ||
    input.dependents < 0
  ) {
    errors.dependents = "0以上の整数を入力してください";
  } else if (input.dependents > MAX_DEPENDENTS) {
    errors.dependents = "人数が多すぎます";
  }

  if (
    !Number.isFinite(input.expenseRate) ||
    input.expenseRate < 0 ||
    input.expenseRate > 1
  ) {
    errors.expenseRate = "0〜100の範囲で入力してください";
  }

  if (!Number.isFinite(input.fixedMonthlyExpense) || input.fixedMonthlyExpense < 0) {
    errors.fixedMonthlyExpense = "0以上の数値を入力してください";
  } else if (input.fixedMonthlyExpense > MAX_AMOUNT) {
    errors.fixedMonthlyExpense = "金額が大きすぎます";
  }

  if (
    !Number.isFinite(input.age) ||
    !Number.isInteger(input.age) ||
    input.age < 0 ||
    input.age > MAX_AGE
  ) {
    errors.age = `0〜${MAX_AGE}の範囲で整数を入力してください`;
  }

  if (
    !Number.isFinite(input.paidLeaveDays) ||
    input.paidLeaveDays < 0 ||
    input.paidLeaveDays > MAX_PAID_LEAVE_DAYS
  ) {
    errors.paidLeaveDays = `0〜${MAX_PAID_LEAVE_DAYS}の範囲で入力してください`;
  }

  for (const key of ["retirementContribution", "otherBenefits"] as const) {
    if (!Number.isFinite(input[key]) || input[key] < 0) {
      errors[key] = "0以上の数値を入力してください";
    } else if (input[key] > MAX_AMOUNT) {
      errors[key] = "金額が大きすぎます";
    }
  }

  return errors;
}
