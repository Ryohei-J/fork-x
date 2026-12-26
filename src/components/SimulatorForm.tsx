"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import AdmaxAd from "@/components/AdmaxAd";
import { convertAmount, simulate } from "@/lib/calculator";
import {
  DEFAULT_FREELANCE_EXPENSE_RATE,
  DEFAULT_PAID_LEAVE_DAYS,
  PENSION_RECEIVING_YEARS,
} from "@/lib/calculator/constants";
import type {
  BenefitAdjustedRate,
  ConsumptionTaxType,
  SimulationResult,
  SimulatorInput,
} from "@/lib/calculator/types";
import { validateInput } from "@/lib/calculator/validation";
import { formatYen } from "@/lib/format";
import { decodeSharedInput, encodeSharedInput, SHARED_INPUT_STORAGE_KEY } from "@/lib/share";

const STORAGE_KEY = "fork-x:simulator-input";

const INPUT_CLASS_NAME =
  "w-full rounded-lg border border-black/[.08] bg-transparent px-3 py-1.5 text-sm outline-none transition-colors focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 dark:border-white/[.145]";

const AMOUNT_INPUT_CLASS_NAME =
  "w-full rounded-lg border border-black/[.08] bg-transparent px-3 py-1.5 text-lg font-semibold tabular-nums outline-none transition-colors focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 dark:border-white/[.145]";

const FIELD_LABEL_CLASS_NAME =
  "text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400";

const CARD_CLASS_NAME =
  "rounded-2xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950";

const DEFAULT_INPUT: SimulatorInput = {
  employeeAmount: 6_000_000,
  employeeMode: "annual",
  freelanceAmount: 6_000_000,
  freelanceMode: "annual",
  workingMonths: 12,
  dependents: 0,
  expenseRate: DEFAULT_FREELANCE_EXPENSE_RATE,
  fixedMonthlyExpense: 0,
  taxFilingType: "blue",
  age: 30,
  consumptionTaxType: "exempt",
  paidLeaveDays: DEFAULT_PAID_LEAVE_DAYS,
  retirementContribution: 0,
  otherBenefits: 0,
};

const TAX_FILING_LABELS = {
  blue: "青色申告（65万円控除）",
  white: "白色申告（控除なし）",
};

const CONSUMPTION_TAX_LABELS = {
  exempt: "免税",
  twentyPercent: "2割特例",
  simplified: "簡易課税",
};

const CONSUMPTION_TAX_NOTES: Record<ConsumptionTaxType, string> = {
  exempt: "インボイス登録をしておらず、2年前の課税売上が1,000万円以下の人など。納税はありません。",
  twentyPercent:
    "インボイス登録をきっかけに課税事業者になった人向け。受け取った消費税の20%を納めます。2年前の課税売上が1,000万円以下などの条件があり、個人は2026年分までです。",
  simplified:
    "2年前の課税売上が5,000万円以下で、事前に届け出た人向け。受け取った消費税の50%を納めます（サービス業の場合）。",
};

let storedInputCache: SimulatorInput | undefined;
// 共有URLから読み込んだ条件。編集されるまでは、閲覧者自身の保存値を上書きしない
let sharedInput: SimulatorInput | null = null;

// localStorage の読み取りはSSR時にできないため、useSyncExternalStore で
// サーバー/クライアントの初回描画は常に DEFAULT_INPUT を返し、
// マウント後に実際の保存値へ差し替える（ハイドレーション不一致を避けるため）
function readStoredInput(): SimulatorInput {
  if (storedInputCache) return storedInputCache;
  sharedInput = decodeSharedInput(
    sessionStorage.getItem(SHARED_INPUT_STORAGE_KEY) ?? "",
    DEFAULT_INPUT
  );
  if (sharedInput) {
    storedInputCache = sharedInput;
    return sharedInput;
  }
  const raw = localStorage.getItem(STORAGE_KEY);
  let result = DEFAULT_INPUT;
  if (raw) {
    try {
      result = { ...DEFAULT_INPUT, ...JSON.parse(raw) };
    } catch {
      result = DEFAULT_INPUT;
    }
  }
  storedInputCache = result;
  return result;
}

function subscribeNoop() {
  return () => {};
}

function getServerSnapshot() {
  return DEFAULT_INPUT;
}

export default function SimulatorForm() {
  const storedInput = useSyncExternalStore(subscribeNoop, readStoredInput, getServerSnapshot);
  const [input, setInput] = useState<SimulatorInput>(DEFAULT_INPUT);

  // input がまだ初期値のままで、保存済みデータが読み込まれたら一度だけ反映する。
  // （input は同期後・ユーザー編集後は必ず新しいオブジェクト参照になるため、以後この条件は成立しない）
  if (input === DEFAULT_INPUT && storedInput !== DEFAULT_INPUT) {
    setInput(storedInput);
  }

  useEffect(() => {
    // 初回描画の時点では保存値をまだ読み込んでいないため、ここで保存すると保存値を初期値で上書きしてしまう
    if (input === DEFAULT_INPUT || input === sharedInput) return;
    sessionStorage.removeItem(SHARED_INPUT_STORAGE_KEY);
    storedInputCache = input;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
  }, [input]);

  // DEFAULT_INPUT をそのまま渡すと、上のハイドレーション判定（input === DEFAULT_INPUT）が
  // 再度真になり、直後に保存済みの値へ上書きされてしまうため、必ずコピーを渡す
  const resetInput = () => setInput({ ...DEFAULT_INPUT });

  const errors = validateInput(input);
  const hasErrors = Object.keys(errors).length > 0;
  const result = hasErrors ? null : simulate(input);
  const resultRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex w-full max-w-6xl flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <section
          className={`flex h-full flex-col justify-between gap-5 ${CARD_CLASS_NAME} p-6`}
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-accent-700 dark:text-accent-400">
              {input === sharedInput && "共有された条件を表示しています"}
            </p>
            <button
              type="button"
              onClick={resetInput}
              className="whitespace-nowrap text-xs font-medium text-zinc-500 hover:text-accent-600 dark:text-zinc-400 dark:hover:text-accent-400"
            >
              入力を初期値にリセット
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className={FIELD_LABEL_CLASS_NAME}>正社員の入力単位</label>
              <OptionToggle
                value={input.employeeMode}
                onChange={(employeeMode) =>
                  setInput((prev) => ({
                    ...prev,
                    employeeMode,
                    employeeAmount: convertAmount(prev.employeeAmount, prev.employeeMode, employeeMode, 12),
                  }))
                }
                options={{ annual: "年収", monthly: "月給" }}
              />
              <label htmlFor="employeeAmount" className={`mt-1 ${FIELD_LABEL_CLASS_NAME}`}>
                正社員の{input.employeeMode === "annual" ? "年収" : "月給"}（額面）
              </label>
              <div className="flex items-center gap-2">
                <NumberInput
                  id="employeeAmount"
                  step="any"
                  value={input.employeeAmount / 10_000}
                  onChange={(value) =>
                    setInput((prev) => ({ ...prev, employeeAmount: value * 10_000 }))
                  }
                  className={AMOUNT_INPUT_CLASS_NAME}
                />
                <span className="whitespace-nowrap text-sm text-zinc-500">万円</span>
              </div>
              <FieldError message={errors.employeeAmount} />
            </div>

            <div className="flex flex-col gap-2">
              <label className={FIELD_LABEL_CLASS_NAME}>フリーランスの入力単位</label>
              <OptionToggle
                value={input.freelanceMode}
                onChange={(freelanceMode) =>
                  setInput((prev) => ({
                    ...prev,
                    freelanceMode,
                    freelanceAmount: convertAmount(
                      prev.freelanceAmount,
                      prev.freelanceMode,
                      freelanceMode,
                      // 稼働月数が入力途中（空欄など）でも、金額が0や無限大にならないようにする
                      errors.workingMonths ? 12 : prev.workingMonths
                    ),
                  }))
                }
                options={{ annual: "年間報酬", monthly: "月額報酬" }}
              />
              <label htmlFor="freelanceAmount" className={`mt-1 ${FIELD_LABEL_CLASS_NAME}`}>
                フリーランスの{input.freelanceMode === "annual" ? "報酬（年間・税込み）" : "報酬（月額・税込み）"}
              </label>
              <div className="flex items-center gap-2">
                <NumberInput
                  id="freelanceAmount"
                  step="any"
                  value={input.freelanceAmount / 10_000}
                  onChange={(value) =>
                    setInput((prev) => ({ ...prev, freelanceAmount: value * 10_000 }))
                  }
                  className={AMOUNT_INPUT_CLASS_NAME}
                />
                <span className="whitespace-nowrap text-sm text-zinc-500">万円</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                消費税を別に受け取る契約なら、1.1倍した金額を入力してください
              </p>
              <FieldError message={errors.freelanceAmount} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="workingMonths" className={FIELD_LABEL_CLASS_NAME}>
                フリーランスの稼働月数
              </label>
              <div className="flex items-center gap-1.5">
                <NumberInput
                  id="workingMonths"
                  max={12}
                  step={1}
                  value={input.workingMonths}
                  onChange={(workingMonths) => setInput((prev) => ({ ...prev, workingMonths }))}
                  className={INPUT_CLASS_NAME}
                />
                <span className="whitespace-nowrap text-sm text-zinc-500">か月／年</span>
              </div>
              <FieldError message={errors.workingMonths} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="expenseRate" className={FIELD_LABEL_CLASS_NAME}>
                必要経費率
              </label>
              <div className="flex items-center gap-1.5">
                <NumberInput
                  id="expenseRate"
                  max={100}
                  step="any"
                  value={input.expenseRate * 100}
                  onChange={(value) =>
                    setInput((prev) => ({ ...prev, expenseRate: value / 100 }))
                  }
                  className={INPUT_CLASS_NAME}
                />
                <span className="text-sm text-zinc-500">%</span>
              </div>
              <FieldError message={errors.expenseRate} />
            </div>

            <div className="flex flex-col gap-2 sm:col-span-2">
              <label htmlFor="fixedMonthlyExpense" className={FIELD_LABEL_CLASS_NAME}>
                フリーランスの毎月の固定費
              </label>
              <div className="flex items-center gap-1.5">
                <NumberInput
                  id="fixedMonthlyExpense"
                  step="any"
                  value={input.fixedMonthlyExpense / 10_000}
                  onChange={(value) =>
                    setInput((prev) => ({ ...prev, fixedMonthlyExpense: value * 10_000 }))
                  }
                  className={INPUT_CLASS_NAME}
                />
                <span className="whitespace-nowrap text-sm text-zinc-500">万円／月</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                稼働しない月も含めて12か月分を、必要経費率の分に加えます。自宅の家賃や通信費は、仕事で使う割合の分だけ入力してください
              </p>
              <FieldError message={errors.fixedMonthlyExpense} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="dependents" className={FIELD_LABEL_CLASS_NAME}>
                扶養人数
              </label>
              <NumberInput
                id="dependents"
                step={1}
                value={input.dependents}
                onChange={(dependents) => setInput((prev) => ({ ...prev, dependents }))}
                className={INPUT_CLASS_NAME}
              />
              <FieldError message={errors.dependents} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="age" className={FIELD_LABEL_CLASS_NAME}>
                年齢
              </label>
              <NumberInput
                id="age"
                step={1}
                value={input.age}
                onChange={(age) => setInput((prev) => ({ ...prev, age }))}
                className={INPUT_CLASS_NAME}
              />
              <FieldError message={errors.age} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className={FIELD_LABEL_CLASS_NAME}>フリーランスの確定申告方式</label>
            <OptionToggle
              value={input.taxFilingType}
              onChange={(taxFilingType) => setInput((prev) => ({ ...prev, taxFilingType }))}
              options={TAX_FILING_LABELS}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className={FIELD_LABEL_CLASS_NAME}>フリーランスの消費税</label>
            <OptionToggle
              value={input.consumptionTaxType}
              onChange={(consumptionTaxType) =>
                setInput((prev) => ({ ...prev, consumptionTaxType }))
              }
              options={CONSUMPTION_TAX_LABELS}
            />
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {CONSUMPTION_TAX_NOTES[input.consumptionTaxType]}
            </p>
          </div>
        </section>

        <div ref={resultRef} className="flex h-full scroll-mt-20 flex-col gap-6">
          {result ? (
            <>
              <section className={`${CARD_CLASS_NAME} p-6 text-center`}>
                <DiffSummary
                  employeeTakeHome={result.employee.takeHomePay}
                  freelanceTakeHome={result.freelance.takeHomePay}
                />
                <BreakEvenSummary
                  revenue={result.breakEvenRevenue}
                  workingMonths={input.workingMonths}
                />
                <ShareButton input={input} />
              </section>

              <section className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <ResultCard title="正社員の場合" takeHomeValue={result.employee.takeHomePay}>
                  <BreakdownRow label="額面年収" value={result.employee.grossIncome} />
                  <BreakdownRow label="健康保険料" value={-result.employee.healthInsurance} />
                  {result.employee.careInsurance > 0 && (
                    <BreakdownRow label="介護保険料" value={-result.employee.careInsurance} />
                  )}
                  <BreakdownRow label="厚生年金保険料" value={-result.employee.employeePension} />
                  <BreakdownRow label="雇用保険料" value={-result.employee.employmentInsurance} />
                  <BreakdownRow label="所得税" value={-result.employee.incomeTax} />
                  <BreakdownRow label="住民税" value={-result.employee.residentTax} />
                </ResultCard>

                <ResultCard
                  title="フリーランスの場合"
                  takeHomeValue={result.freelance.takeHomePay}
                >
                  <BreakdownRow label="報酬総額" value={result.freelance.grossIncome} />
                  <BreakdownRow
                    label={`必要経費（経費率${formatInputNumber(input.expenseRate * 100)}%）`}
                    value={-(result.freelance.expenses - result.freelance.fixedExpenses)}
                  />
                  {result.freelance.fixedExpenses > 0 && (
                    <BreakdownRow
                      label="固定費（12か月分）"
                      value={-result.freelance.fixedExpenses}
                    />
                  )}
                  {result.freelance.consumptionTax > 0 && (
                    <BreakdownRow label="消費税" value={-result.freelance.consumptionTax} />
                  )}
                  <BreakdownRow
                    label="国民健康保険料"
                    value={-result.freelance.nationalHealthInsurance}
                  />
                  {result.freelance.careInsurance > 0 && (
                    <BreakdownRow label="介護分保険料" value={-result.freelance.careInsurance} />
                  )}
                  <BreakdownRow label="国民年金保険料" value={-result.freelance.nationalPension} />
                  <BreakdownRow label="所得税" value={-result.freelance.incomeTax} />
                  <BreakdownRow label="住民税" value={-result.freelance.residentTax} />
                </ResultCard>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              入力内容にエラーがあります。上記の項目を確認してください。
            </section>
          )}
        </div>
      </div>

      <MobileResultBar
        resultRef={resultRef}
        diff={result && result.freelance.takeHomePay - result.employee.takeHomePay}
      />

      <section className={`grid grid-cols-1 gap-6 ${CARD_CLASS_NAME} p-6 lg:grid-cols-2 lg:gap-14`}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              正社員の待遇まで含めて比べる
            </h2>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              有給休暇や退職金は手取りに表れません。今の会社の条件を入れると、同じ条件に必要な月額報酬が分かります。
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="paidLeaveDays" className={FIELD_LABEL_CLASS_NAME}>
              1年に取る有給休暇
            </label>
            <div className="flex items-center gap-1.5">
              <NumberInput
                id="paidLeaveDays"
                max={40}
                step="any"
                value={input.paidLeaveDays}
                onChange={(paidLeaveDays) => setInput((prev) => ({ ...prev, paidLeaveDays }))}
                className={INPUT_CLASS_NAME}
              />
              <span className="whitespace-nowrap text-sm text-zinc-500">日／年</span>
            </div>
            <FieldError message={errors.paidLeaveDays} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="retirementContribution" className={FIELD_LABEL_CLASS_NAME}>
              退職金・企業年金の積み立て
            </label>
            <div className="flex items-center gap-1.5">
              <NumberInput
                id="retirementContribution"
                step="any"
                value={input.retirementContribution / 10_000}
                onChange={(value) =>
                  setInput((prev) => ({ ...prev, retirementContribution: value * 10_000 }))
                }
                className={INPUT_CLASS_NAME}
              />
              <span className="whitespace-nowrap text-sm text-zinc-500">万円／年</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              企業型DCなら会社の掛金の年額、退職金なら見込み額を勤続年数で割った額が目安です
            </p>
            <FieldError message={errors.retirementContribution} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="otherBenefits" className={FIELD_LABEL_CLASS_NAME}>
              その他の福利厚生
            </label>
            <div className="flex items-center gap-1.5">
              <NumberInput
                id="otherBenefits"
                step="any"
                value={input.otherBenefits / 10_000}
                onChange={(value) =>
                  setInput((prev) => ({ ...prev, otherBenefits: value * 10_000 }))
                }
                className={INPUT_CLASS_NAME}
              />
              <span className="whitespace-nowrap text-sm text-zinc-500">万円／年</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              書籍代の補助や健康診断など、年収（額面）に含まれないものの合計
            </p>
            <FieldError message={errors.otherBenefits} />
          </div>
        </div>

        {result ? (
          <BenefitRateSummary result={result} workingMonths={input.workingMonths} />
        ) : (
          <p className="text-sm text-rose-700 dark:text-rose-300">
            入力内容にエラーがあるため計算できません。
          </p>
        )}
      </section>

      <AdmaxAd />

      <details className={`group w-full ${CARD_CLASS_NAME} p-6`}>
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          この試算の前提条件
          <span className="text-zinc-400 transition-transform group-open:rotate-180">▾</span>
        </summary>
        <ul className="mt-4 grid grid-cols-1 gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:grid-cols-2">
          <li>
            ・2026年分（令和8年分）の制度による概算。健康保険料・国民健康保険料には、2026年度に始まった子ども・子育て支援金を含みます
          </li>
          <li>
            ・フリーランスの稼働月数: 年{input.workingMonths}か月（入力で変更可能）。月額報酬と年間報酬の換算に使います。年間報酬を入力した場合、年間の金額は変わりません
          </li>
          <li>・フリーランスの必要経費率: {formatInputNumber(input.expenseRate * 100)}%（入力で変更可能）</li>
          <li>
            ・フリーランスの毎月の固定費: {formatInputNumber(input.fixedMonthlyExpense / 10_000)}万円（入力で変更可能）。稼働月数に関係なく、12か月分を必要経費に加えます
          </li>
          <li>
            ・フリーランスの確定申告方式:{" "}
            {TAX_FILING_LABELS[input.taxFilingType]}
            （入力で変更可能）
          </li>
          <li>・社会保険料は全国平均レートによる概算。健康保険料率や国民健康保険料は都道府県・自治体ごとの実際の差を反映していません</li>
          <li>
            ・「正社員と同じ手取りになるフリーランス報酬」は、入力した必要経費率・固定費・確定申告方式・消費税・扶養人数・年齢のもとで、手取りが正社員以上になる最小の報酬です（税込み、1万円単位）
          </li>
          <li>
            ・フリーランスの消費税: {CONSUMPTION_TAX_LABELS[input.consumptionTaxType]}
            （入力で変更可能）。報酬は税込みの受取額として扱い、納める消費税は経費として所得から差し引きます。実際の仕入れや経費から計算する本則課税には対応していません
          </li>
          <li>
            ・「正社員の待遇まで含めて比べる」では、有給休暇は年240日の稼働日のうち休む日数として、厚生年金は1年の加入で増える年金額の{PENSION_RECEIVING_YEARS}年分として換算しています。年金額の将来の改定や、退職金・年金にかかる税金は考慮していません
          </li>
          <li>・個人事業税は未算入</li>
          <li>・介護保険料は40〜64歳のみ加算（年齢による他の控除の違いは未対応）</li>
          <li>
            ・住民税の非課税措置、国民健康保険料の均等割軽減（7割・5割・2割）は全国共通の基準額で概算反映していますが、実際の判定はより複雑です
          </li>
          <li>
            ・正社員の健康保険料・厚生年金保険料は、年収を「月給12ヶ月分+賞与4ヶ月分（年2回）」という一般的な比率で分解したうえで、それぞれの上限（標準報酬月額・標準賞与額）を反映しています
          </li>
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          ※ 本ツールの計算結果はあくまで概算です。正確な金額は税理士や自治体窓口にご確認ください。
        </p>
      </details>
    </div>
  );
}

/** 入力欄に表示する数値。小数第4位まで（万円単位の欄で1円単位まで）表示する */
function formatInputNumber(value: number): string {
  return String(Math.round(value * 10_000) / 10_000);
}

/**
 * 入力途中の文字列（空欄や「12.」など）を保持する数値入力欄。
 * 空欄は0として計算し、フォーカスが外れたら実際の値の表示に戻す。
 */
function NumberInput({
  id,
  value,
  onChange,
  max,
  step,
  className,
}: {
  id: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  step: number | "any";
  className: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const formatted = formatInputNumber(value);
  const isDraftCurrent = draft !== null && formatInputNumber(Number(draft)) === formatted;

  return (
    <input
      id={id}
      type="number"
      min={0}
      max={max}
      step={step}
      value={isDraftCurrent ? draft : formatted}
      onChange={(e) => {
        const text = e.target.value.replace(/^0+(?=\d)/, "");
        setDraft(text);
        onChange(Number(text));
      }}
      onBlur={() => setDraft(null)}
      className={className}
    />
  );
}

function OptionToggle<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Record<T, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
            value === option
              ? "bg-accent-600 text-white dark:bg-accent-500"
              : "border border-black/[.08] text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-white/[.06]"
          }`}
        >
          {options[option]}
        </button>
      ))}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-rose-600 dark:text-rose-400">{message}</p>;
}

function DiffSummary({
  employeeTakeHome,
  freelanceTakeHome,
}: {
  employeeTakeHome: number;
  freelanceTakeHome: number;
}) {
  const diff = freelanceTakeHome - employeeTakeHome;

  if (diff === 0) {
    return (
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
        正社員とフリーランスの手取りは同額です
      </p>
    );
  }

  const higher = diff > 0 ? "フリーランス" : "正社員";
  const lower = diff > 0 ? "正社員" : "フリーランス";

  return (
    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
      {higher}の方が{lower}より{" "}
      <strong className="whitespace-nowrap text-3xl font-extrabold tracking-tight text-accent-600 dark:text-accent-400">
        {formatYen(Math.abs(diff))}
      </strong>{" "}
      多い
    </p>
  );
}

function ShareButton({ input }: { input: SimulatorInput }) {
  const [copiedInput, setCopiedInput] = useState<SimulatorInput | null>(null);

  const copyUrl = async () => {
    const url = `${location.origin}/#${encodeSharedInput(input)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInput(input);
    } catch {
      window.prompt("このURLをコピーしてください", url);
    }
  };

  return (
    <div className="mt-4 flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={copyUrl}
        className="rounded-full border border-black/[.08] px-4 py-1.5 text-sm font-semibold text-zinc-600 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-white/[.06]"
      >
        <span aria-live="polite">
          {copiedInput === input ? "URLをコピーしました" : "この条件のURLをコピー"}
        </span>
      </button>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        URLには、年収や年齢などの入力内容が含まれます
      </p>
    </div>
  );
}

/** 結果が画面より下にある間だけ、差額を画面の下に固定して表示する（1列表示になる幅のみ） */
function MobileResultBar({
  resultRef,
  diff,
}: {
  resultRef: React.RefObject<HTMLDivElement | null>;
  /** フリーランスと正社員の手取りの差額。入力エラーで計算できないときは null */
  diff: number | null;
}) {
  const [isResultBelow, setIsResultBelow] = useState(false);

  useEffect(() => {
    if (!resultRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsResultBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0),
      { rootMargin: "0px 0px -80px 0px" }
    );
    observer.observe(resultRef.current);
    return () => observer.disconnect();
  }, [resultRef]);

  if (!isResultBelow) return null;

  return (
    <button
      type="button"
      onClick={() => resultRef.current?.scrollIntoView({ behavior: "smooth" })}
      className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-accent-100 bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-left backdrop-blur dark:border-accent-900/60 dark:bg-zinc-900/95 lg:hidden"
    >
      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
        {diff === null ? (
          "入力内容にエラーがあります"
        ) : diff === 0 ? (
          "手取りは同額です"
        ) : (
          <>
            {diff > 0 ? "フリーランス" : "正社員"}が{" "}
            <strong className="whitespace-nowrap text-lg font-extrabold tabular-nums text-accent-600 dark:text-accent-400">
              {formatYen(Math.abs(diff))}
            </strong>{" "}
            多い
          </>
        )}
      </span>
      <span className="whitespace-nowrap text-xs font-semibold text-accent-700 dark:text-accent-400">
        結果を見る ↓
      </span>
    </button>
  );
}

function BreakEvenSummary({
  revenue,
  workingMonths,
}: {
  revenue: number | null;
  workingMonths: number;
}) {
  return (
    <div className="mt-4 border-t border-black/[.08] pt-4 text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
      <h2 className="text-xs font-semibold">
        正社員と同じ手取りになるフリーランス報酬
        <span className="whitespace-nowrap">（税込み）</span>
      </h2>
      {revenue === null ? (
        <p className="mt-1 text-sm">この条件では計算できません。正社員の年収、必要経費率、固定費のいずれかを下げてください。</p>
      ) : (
        <p className="mt-1 text-sm font-medium">
          年間{" "}
          <strong className="whitespace-nowrap text-xl font-extrabold tabular-nums text-zinc-800 dark:text-zinc-200">
            {(revenue / 10_000).toLocaleString("ja-JP")}万円
          </strong>{" "}
          <span className="whitespace-nowrap">
            （月額 約
            {(revenue / workingMonths / 10_000).toLocaleString("ja-JP", {
              maximumFractionDigits: 1,
            })}
            万円{workingMonths < 12 && ` × ${workingMonths}か月`}）
          </span>
        </p>
      )}
    </div>
  );
}

const BENEFIT_LABELS: Record<keyof BenefitAdjustedRate["additions"], string> = {
  paidLeave: "有給休暇",
  pension: "将来の厚生年金",
  retirement: "退職金・企業年金",
  other: "その他の福利厚生",
};

function formatManYen(amount: number): string {
  const value = amount / 10_000;
  return `${value.toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}万円`;
}

function BenefitRateSummary({
  result: { employee, freelance, benefitAdjustedRate: rate },
  workingMonths,
}: {
  result: SimulationResult;
  workingMonths: number;
}) {
  if (rate === null) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        この条件では計算できません。正社員の年収、必要経費率、固定費のいずれかを下げてください。
      </p>
    );
  }

  const gap = rate.total - freelance.grossIncome / workingMonths;
  const benefits = (Object.keys(BENEFIT_LABELS) as (keyof typeof BENEFIT_LABELS)[]).filter(
    (key) => rate.additions[key] > 0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          同じ条件に必要な月額報酬<span className="whitespace-nowrap">（税込み）</span>
        </h3>
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <strong className="whitespace-nowrap text-3xl font-extrabold tracking-tight tabular-nums text-accent-600 dark:text-accent-400">
            {formatManYen(rate.total)}
          </strong>
          {employee.grossIncome > 0 && (
            <span className="ml-2 whitespace-nowrap">
              12か月分で年収の{((rate.total * 12) / employee.grossIncome).toFixed(2)}倍
            </span>
          )}
        </p>
      </div>

      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500 dark:text-zinc-400">手取りを揃える月額</dt>
          <dd className="font-semibold tabular-nums">{formatManYen(rate.base)}</dd>
        </div>
        {benefits.map((key) => (
          <div key={key} className="flex justify-between gap-4">
            <dt className="text-zinc-500 dark:text-zinc-400">{BENEFIT_LABELS[key]}</dt>
            <dd className="font-semibold tabular-nums">+{formatManYen(rate.additions[key])}</dd>
          </div>
        ))}
      </dl>

      <p className="border-t border-accent-100 pt-4 text-sm leading-relaxed text-zinc-600 dark:border-accent-900/60 dark:text-zinc-400">
        {gap > 0
          ? `入力中のフリーランスの報酬では、月額があと${formatManYen(gap)}足りません。`
          : "入力中のフリーランスの報酬は、この金額以上です。"}
      </p>
      <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        厚生年金は、正社員として1年働くと増える年金額（年{formatManYen(rate.pensionIncreasePerYear)}）を
        {PENSION_RECEIVING_YEARS}年間受け取る前提です。傷病手当金や雇用保険、案件が途切れるリスクは含みません。
      </p>
    </div>
  );
}

function ResultCard({
  title,
  takeHomeValue,
  children,
}: {
  title: string;
  takeHomeValue: number;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex h-full flex-col gap-3 ${CARD_CLASS_NAME} p-5`}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
        <span className="h-2.5 w-2.5 rounded-full bg-accent-500" aria-hidden="true" />
        {title}
      </h2>
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex flex-col gap-1.5">{children}</div>
        <TakeHomeRow value={takeHomeValue} />
      </div>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">
        {value >= 0 ? "" : "−"}
        {formatYen(Math.abs(value))}
      </span>
    </div>
  );
}

function TakeHomeRow({ value }: { value: number }) {
  return (
    <div className="mt-3 flex items-center justify-between border-t-2 border-accent-100 pt-3 dark:border-accent-900">
      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        手取り
      </span>
      <span className="whitespace-nowrap text-2xl font-extrabold tabular-nums text-accent-700 dark:text-accent-400">
        {formatYen(value)}
      </span>
    </div>
  );
}
