import { describe, expect, it } from "vitest";
import { calcFreelanceTakeHome } from "./freelance";
import type { FreelanceConditions } from "./types";

const BASE: FreelanceConditions = {
  dependents: 0,
  expenseRate: 0.1,
  fixedMonthlyExpense: 0,
  taxFilingType: "blue",
  age: 30,
  consumptionTaxType: "exempt",
};

describe("calcFreelanceTakeHome", () => {
  it("報酬600万円・扶養0人・経費率10%・青色申告・30歳（介護保険対象外）の場合を計算する", () => {
    const result = calcFreelanceTakeHome(6_000_000, BASE);

    expect(result.grossIncome).toBe(6_000_000);
    expect(result.expenses).toBe(600_000);
    expect(result.careInsurance).toBe(0);
    expect(result.nationalHealthInsurance).toBe(448_560);
    expect(result.nationalPension).toBe(215_040);
    expect(result.incomeTax).toBe(211_490);
    expect(result.residentTax).toBe(370_640);
    expect(result.takeHomePay).toBe(4_154_270);
  });

  it("白色申告は青色申告特別控除がない分、事業所得が65万円多くなり手取りが減る", () => {
    const blue = calcFreelanceTakeHome(6_000_000, BASE);
    const white = calcFreelanceTakeHome(6_000_000, { ...BASE, taxFilingType: "white" });
    expect(white.takeHomePay).toBeLessThan(blue.takeHomePay);
  });

  it("40〜64歳は介護分の国民健康保険料が追加でかかる", () => {
    const notEligible = calcFreelanceTakeHome(6_000_000, { ...BASE, age: 39 });
    const eligible = calcFreelanceTakeHome(6_000_000, { ...BASE, age: 40 });

    expect(eligible.careInsurance).toBeGreaterThan(0);
    expect(notEligible.careInsurance).toBe(0);
    expect(eligible.takeHomePay).toBeLessThan(notEligible.takeHomePay);
  });

  it("経費率が上がると事業所得が減り手取りも下がる", () => {
    const lowExpense = calcFreelanceTakeHome(6_000_000, BASE);
    const highExpense = calcFreelanceTakeHome(6_000_000, { ...BASE, expenseRate: 0.3 });
    expect(highExpense.expenses).toBe(1_800_000);
    expect(highExpense.takeHomePay).toBeLessThan(lowExpense.takeHomePay);
  });

  it("毎月の固定費は12か月分を、経費率の分に加えて差し引く", () => {
    const fixed = calcFreelanceTakeHome(6_000_000, { ...BASE, fixedMonthlyExpense: 50_000 });
    expect(fixed.fixedExpenses).toBe(600_000);
    expect(fixed.expenses).toBe(1_200_000);
    // 経費の合計が同じなら、割合で入力した場合と手取りは変わらない
    const byRate = calcFreelanceTakeHome(6_000_000, { ...BASE, expenseRate: 0.2 });
    expect(fixed.takeHomePay).toBe(byRate.takeHomePay);
  });

  it("固定費が報酬を上回ると、税金は0円で手取りはマイナスになる", () => {
    const result = calcFreelanceTakeHome(0, { ...BASE, fixedMonthlyExpense: 50_000 });
    expect(result.incomeTax).toBe(0);
    expect(result.residentTax).toBe(0);
    expect(result.takeHomePay).toBe(-600_000 - result.socialInsurance);
  });

  it("40〜64歳の国民健康保険料は、医療分+支援金分93万円・子ども分3万円と介護分17万円でそれぞれ頭打ちになる", () => {
    const result = calcFreelanceTakeHome(100_000_000, { ...BASE, age: 45 });
    expect(result.nationalHealthInsurance).toBe(960_000);
    expect(result.careInsurance).toBe(170_000);
  });

  it("介護分のない年齢では、国民健康保険料は96万円で頭打ちになる", () => {
    const result = calcFreelanceTakeHome(15_000_000, BASE);
    expect(result.nationalHealthInsurance).toBe(960_000);
    expect(result.careInsurance).toBe(0);
  });

  it("介護分だけが上限に達しても、医療分+支援金分は上限の影響を受けない", () => {
    const result = calcFreelanceTakeHome(11_000_000, { ...BASE, age: 45 });
    // 所得割の算定基礎: 11,000,000 - 1,100,000 - 650,000 - 430,000 = 8,820,000
    // 医療分+支援金分: 8,820,000 * 9% + 45,000 = 838,800
    // 子ども分: 8,820,000 * 0.3% + 1,800 = 28,260
    expect(result.nationalHealthInsurance).toBe(838_800 + 28_260);
    // 8,820,000 * 2% + 16,000 = 192,400 → 上限170,000
    expect(result.careInsurance).toBe(170_000);
  });

  it("高所得（軽減対象外）では扶養人数が増えると国民健康保険料の均等割が増える", () => {
    const withoutDependents = calcFreelanceTakeHome(6_000_000, BASE);
    const withDependents = calcFreelanceTakeHome(6_000_000, { ...BASE, dependents: 2 });
    expect(withDependents.nationalHealthInsurance).toBe(
      withoutDependents.nationalHealthInsurance + (45_000 + 1_800) * 2
    );
  });

  it("事業所得が43万円以下なら国民健康保険料の均等割は7割軽減される", () => {
    // 報酬43万円・経費率0%・青色申告なし相当（白色申告）で事業所得=43万円ちょうど
    const result = calcFreelanceTakeHome(430_000, { ...BASE, expenseRate: 0, taxFilingType: "white" });
    // 均等割46,800円（子ども分1,800円を含む）のうち7割軽減 → 3割の14,040円のみ
    expect(result.nationalHealthInsurance).toBe(14_040);
  });

  it("軽減判定の基準額（単身で5割=74万円、2割=100万円）ちょうどなら、均等割が5割・2割軽減される", () => {
    // 310,000 * 9.3% + 46,800 * 50% = 28,830 + 23,400
    expect(calcFreelanceTakeHome(740_000, { ...BASE, expenseRate: 0, taxFilingType: "white" }).nationalHealthInsurance).toBe(52_230);
    // 570,000 * 9.3% + 46,800 * 80% = 53,010 + 37,440
    expect(calcFreelanceTakeHome(1_000_000, { ...BASE, expenseRate: 0, taxFilingType: "white" }).nationalHealthInsurance).toBe(90_450);
  });

  it("報酬0円でも国民健康保険料の均等割（7割軽減後）・国民年金は定額でかかるが、住民税は非課税になる", () => {
    const result = calcFreelanceTakeHome(0, BASE);
    expect(result.incomeTax).toBe(0);
    // 事業所得0円は7割軽減の対象のため、均等割46,800円のうち3割(14,040円)のみ課税
    expect(result.nationalHealthInsurance).toBe(14_040);
    // 国民年金は定額
    expect(result.nationalPension).toBe(215_040);
    // 合計所得金額0円は住民税の非課税限度額以下のため住民税は0円
    expect(result.residentTax).toBe(0);
    expect(result.takeHomePay).toBe(-(14_040 + 215_040));
  });

  it("免税事業者は消費税を納めない", () => {
    expect(calcFreelanceTakeHome(6_000_000, BASE).consumptionTax).toBe(0);
  });

  it("2割特例は、税込みの報酬に含まれる消費税の20%を納め、その分だけ所得も減る", () => {
    const result = calcFreelanceTakeHome(6_000_000, {
      ...BASE,
      consumptionTaxType: "twentyPercent",
    });
    // 6,000,000 * 10/110 * 20% = 109,090 → 100円未満切り捨て
    expect(result.consumptionTax).toBe(109_000);
    // 青色申告後の所得: 6,000,000 - 600,000 - 109,000 - 650,000 = 4,641,000
    // 国保: 4,211,000 * 9.3% + 46,800 = 438,423
    expect(result.nationalHealthInsurance).toBe(438_423);
    // (4,641,000 - 653,463 - 1,040,000) * 10% - 97,500 = 197,254 → * 1.021
    expect(result.incomeTax).toBe(201_396);
    // (4,641,000 - 653,463 - 430,000) * 10% + 5,000
    expect(result.residentTax).toBe(360_754);
    expect(result.takeHomePay).toBe(4_075_387);
  });

  it("簡易課税は、税込みの報酬に含まれる消費税の50%を納める", () => {
    const simplified = { ...BASE, consumptionTaxType: "simplified" } as const;
    // 6,600,000 * 10/110 * 50% = 300,000
    expect(calcFreelanceTakeHome(6_600_000, simplified).consumptionTax).toBe(300_000);
  });
});
