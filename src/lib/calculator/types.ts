export type IncomeInputMode = "annual" | "monthly";
export type TaxFilingType = "blue" | "white";
/** 消費税の扱い（免税事業者、2割特例、簡易課税） */
export type ConsumptionTaxType = "exempt" | "twentyPercent" | "simplified";

export interface SimulatorInput {
  /** 正社員の場合の金額（円） */
  employeeAmount: number;
  /** employeeAmount が年収か月給か */
  employeeMode: IncomeInputMode;
  /** フリーランスの場合の金額（円、消費税を含む受取額） */
  freelanceAmount: number;
  /** freelanceAmount が年収か月額報酬か */
  freelanceMode: IncomeInputMode;
  /** フリーランスの年間の稼働月数（1〜12）。月額報酬と年間報酬の換算に使用 */
  workingMonths: number;
  /** 扶養人数 */
  dependents: number;
  /** フリーランスの必要経費率（0〜1） */
  expenseRate: number;
  /** フリーランスの毎月の固定費（円）。稼働月数に関係なく12か月分を必要経費に加える */
  fixedMonthlyExpense: number;
  /** フリーランスの確定申告方式（青色申告=65万円控除、白色申告=控除なし） */
  taxFilingType: TaxFilingType;
  /** 年齢（介護保険料の対象判定に使用） */
  age: number;
  /** フリーランスの消費税の扱い */
  consumptionTaxType: ConsumptionTaxType;
}

/** フリーランスの手取りを決める、報酬以外の条件 */
export type FreelanceConditions = Pick<
  SimulatorInput,
  | "dependents"
  | "expenseRate"
  | "fixedMonthlyExpense"
  | "taxFilingType"
  | "age"
  | "consumptionTaxType"
>;

export interface ResultBreakdown {
  /** 額面年収（フリーランスの場合は報酬総額） */
  grossIncome: number;
  /** 必要経費（フリーランスのみ、正社員は0） */
  expenses: number;
  /** 社会保険料の合計 */
  socialInsurance: number;
  /** 所得税 */
  incomeTax: number;
  /** 住民税 */
  residentTax: number;
  /** 手取り額 */
  takeHomePay: number;
}

export interface EmployeeBreakdown extends ResultBreakdown {
  /** 健康保険料（子ども・子育て支援金を含む） */
  healthInsurance: number;
  /** 介護保険料（40〜64歳のみ発生） */
  careInsurance: number;
  employeePension: number;
  employmentInsurance: number;
}

export interface FreelanceBreakdown extends ResultBreakdown {
  /** 必要経費（expenses）のうち、毎月の固定費の12か月分 */
  fixedExpenses: number;
  /** 納める消費税（免税事業者は0） */
  consumptionTax: number;
  /** 国民健康保険料（医療分+支援金分+子ども分。介護分は careInsurance） */
  nationalHealthInsurance: number;
  /** 介護保険料（40〜64歳のみ発生） */
  careInsurance: number;
  nationalPension: number;
}

export interface SimulationResult {
  employee: EmployeeBreakdown;
  freelance: FreelanceBreakdown;
  /** 正社員と同じ手取りになるフリーランスの年間報酬（円、1万円単位）。求められない場合は null */
  breakEvenRevenue: number | null;
}
