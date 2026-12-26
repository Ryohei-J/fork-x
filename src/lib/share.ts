import type { SimulatorInput } from "./calculator/types";
import { validateInput } from "./calculator/validation";

export const SHARED_INPUT_STORAGE_KEY = "fork-x:shared-input";

const OPTIONS: { [K in keyof SimulatorInput as SimulatorInput[K] extends string ? K : never]: readonly SimulatorInput[K][] } = {
  employeeMode: ["annual", "monthly"],
  freelanceMode: ["annual", "monthly"],
  taxFilingType: ["blue", "white"],
  consumptionTaxType: ["exempt", "twentyPercent", "simplified"],
};

/** 入力条件を、共有URLの「#」より後ろに付ける文字列にする */
export function encodeSharedInput(input: SimulatorInput): string {
  return new URLSearchParams(
    Object.entries(input).map(([key, value]) => [key, String(value)])
  ).toString();
}

/**
 * 共有URLの文字列を入力条件に戻す。ない項目は defaults で補う。
 * 共有URLの形でないか、値が1つでも不正なら null を返す。
 */
export function decodeSharedInput(text: string, defaults: SimulatorInput): SimulatorInput | null {
  const params = new URLSearchParams(text);
  if (!params.has("employeeAmount")) return null;

  const values: Record<string, string | number> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const raw = params.get(key);
    if (raw === null) continue;
    if (key in OPTIONS) {
      const options: readonly string[] = OPTIONS[key as keyof typeof OPTIONS];
      if (!options.includes(raw)) return null;
      values[key] = raw;
    } else {
      values[key] = raw.trim() === "" ? NaN : Number(raw);
    }
  }

  const input = values as unknown as SimulatorInput;
  return Object.keys(validateInput(input)).length === 0 ? input : null;
}

/**
 * <head> 内で広告・アクセス解析のスクリプトより先に同期実行し、共有URLの条件を
 * sessionStorage に移してアドレスから消すスクリプト。
 * 年収などの条件が、URLを読む外部のスクリプトに渡らないようにする。
 * 表示中のページに共有URLを貼り付けた場合は、条件を移してから読み込み直す。
 */
export const SHARED_INPUT_CAPTURE_SCRIPT = `(function(){function c(){var h=location.hash;if(!/[#&]employeeAmount=/.test(h))return false;try{sessionStorage.setItem("${SHARED_INPUT_STORAGE_KEY}",h.slice(1))}catch(e){}history.replaceState(history.state,"",location.pathname+location.search);return true}c();addEventListener("popstate",function(){if(c())location.reload()})})()`;
