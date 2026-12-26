import {
  BLUE_RETURN_DEDUCTION,
  CONSUMPTION_TAX_PAYMENT_RATES,
  CONSUMPTION_TAX_RATE,
  NATIONAL_HEALTH_INSURANCE_BASIC_DEDUCTION,
  NATIONAL_HEALTH_INSURANCE_CARE_CAP,
  NATIONAL_HEALTH_INSURANCE_CARE_INCOME_RATE,
  NATIONAL_HEALTH_INSURANCE_CARE_PER_CAPITA,
  NATIONAL_HEALTH_INSURANCE_CHILD_CAP,
  NATIONAL_HEALTH_INSURANCE_CHILD_INCOME_RATE,
  NATIONAL_HEALTH_INSURANCE_CHILD_PER_CAPITA,
  NATIONAL_HEALTH_INSURANCE_INCOME_RATE,
  NATIONAL_HEALTH_INSURANCE_MEDICAL_CAP,
  NATIONAL_HEALTH_INSURANCE_PER_CAPITA,
  NATIONAL_HEALTH_INSURANCE_REDUCTION_20_PER_PERSON,
  NATIONAL_HEALTH_INSURANCE_REDUCTION_50_PER_PERSON,
  NATIONAL_HEALTH_INSURANCE_REDUCTION_BASE,
  NATIONAL_PENSION_ANNUAL,
  WHITE_RETURN_DEDUCTION,
} from "./constants";
import {
  calcIncomeTax,
  calcPersonalDeductions,
  calcResidentTax,
  isCareInsuranceEligible,
} from "./tax";
import type { ConsumptionTaxType, FreelanceBreakdown, FreelanceConditions } from "./types";

/**
 * 国民健康保険料・均等割の軽減割合（7割・5割・2割軽減）を判定する。
 * 判定基準は全国共通（自治体差はない）。
 */
function calcReductionRate(businessIncomeAfterDeductions: number, householdSize: number): number {
  if (businessIncomeAfterDeductions <= NATIONAL_HEALTH_INSURANCE_REDUCTION_BASE) return 0.7;
  if (
    businessIncomeAfterDeductions <=
    NATIONAL_HEALTH_INSURANCE_REDUCTION_BASE +
      NATIONAL_HEALTH_INSURANCE_REDUCTION_50_PER_PERSON * householdSize
  ) {
    return 0.5;
  }
  if (
    businessIncomeAfterDeductions <=
    NATIONAL_HEALTH_INSURANCE_REDUCTION_BASE +
      NATIONAL_HEALTH_INSURANCE_REDUCTION_20_PER_PERSON * householdSize
  ) {
    return 0.2;
  }
  return 0;
}

/**
 * 国民健康保険料（医療分+支援金分+子ども分+介護分）を概算する。
 * 全国平均レートを使用し、自治体ごとの差は反映しない。
 * 低所得世帯向けの均等割軽減（7割・5割・2割）は全国共通の基準額で判定する。
 * 賦課限度額は「医療分+支援金分」「子ども分」「介護分」に分けて適用する。
 */
function calcNationalHealthInsurance(
  businessIncomeAfterDeductions: number,
  dependents: number,
  careEligible: boolean
): { base: number; care: number } {
  const assessmentBase = Math.max(
    0,
    businessIncomeAfterDeductions - NATIONAL_HEALTH_INSURANCE_BASIC_DEDUCTION
  );
  const householdSize = 1 + Math.max(0, dependents);
  const reductionRate = calcReductionRate(businessIncomeAfterDeductions, householdSize);
  const perCapitaFactor = 1 - reductionRate;

  const medical =
    assessmentBase * NATIONAL_HEALTH_INSURANCE_INCOME_RATE +
    NATIONAL_HEALTH_INSURANCE_PER_CAPITA * householdSize * perCapitaFactor;
  const child =
    assessmentBase * NATIONAL_HEALTH_INSURANCE_CHILD_INCOME_RATE +
    NATIONAL_HEALTH_INSURANCE_CHILD_PER_CAPITA * householdSize * perCapitaFactor;
  const care = careEligible
    ? assessmentBase * NATIONAL_HEALTH_INSURANCE_CARE_INCOME_RATE +
      NATIONAL_HEALTH_INSURANCE_CARE_PER_CAPITA * householdSize * perCapitaFactor
    : 0;

  return {
    base: Math.round(
      Math.min(medical, NATIONAL_HEALTH_INSURANCE_MEDICAL_CAP) +
        Math.min(child, NATIONAL_HEALTH_INSURANCE_CHILD_CAP)
    ),
    care: Math.round(Math.min(care, NATIONAL_HEALTH_INSURANCE_CARE_CAP)),
  };
}

/** 税込みの報酬に含まれる消費税から、納める額を概算する（100円未満切り捨て） */
function calcConsumptionTax(annualRevenue: number, type: ConsumptionTaxType): number {
  const received = (annualRevenue * CONSUMPTION_TAX_RATE) / (1 + CONSUMPTION_TAX_RATE);
  const payable = Math.round(received * CONSUMPTION_TAX_PAYMENT_RATES[type]);
  return Math.floor(payable / 100) * 100;
}

/** フリーランスとして働いた場合の手取りを概算する */
export function calcFreelanceTakeHome(
  annualRevenue: number,
  {
    dependents,
    expenseRate,
    fixedMonthlyExpense,
    taxFilingType,
    age,
    consumptionTaxType,
  }: FreelanceConditions
): FreelanceBreakdown {
  const fixedExpenses = Math.round(fixedMonthlyExpense * 12);
  const expenses = Math.round(annualRevenue * expenseRate) + fixedExpenses;
  const consumptionTax = calcConsumptionTax(annualRevenue, consumptionTaxType);
  const businessIncome = annualRevenue - expenses - consumptionTax;
  const returnDeduction = taxFilingType === "blue" ? BLUE_RETURN_DEDUCTION : WHITE_RETURN_DEDUCTION;
  const businessIncomeAfterReturn = Math.max(0, businessIncome - returnDeduction);

  const { base: nationalHealthInsurance, care: careInsurance } = calcNationalHealthInsurance(
    businessIncomeAfterReturn,
    dependents,
    isCareInsuranceEligible(age)
  );
  const nationalPension = NATIONAL_PENSION_ANNUAL;
  const socialInsurance = nationalHealthInsurance + careInsurance + nationalPension;

  const incomeAfterInsurance = businessIncomeAfterReturn - socialInsurance;
  const deductions = calcPersonalDeductions(dependents, businessIncomeAfterReturn);

  const incomeTax = calcIncomeTax(incomeAfterInsurance - deductions.incomeTax);
  const residentTax = calcResidentTax(
    incomeAfterInsurance - deductions.residentTax,
    businessIncomeAfterReturn,
    dependents
  );
  const takeHomePay = businessIncome - socialInsurance - incomeTax - residentTax;

  return {
    grossIncome: annualRevenue,
    expenses,
    fixedExpenses,
    consumptionTax,
    socialInsurance,
    nationalHealthInsurance,
    careInsurance,
    nationalPension,
    incomeTax,
    residentTax,
    takeHomePay,
  };
}
