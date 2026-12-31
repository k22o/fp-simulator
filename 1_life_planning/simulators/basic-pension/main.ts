import { getElement } from "../../../shared/dom";
import { formatNumber, formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import {
  ADDITIONAL_PENSION_PER_MONTH,
  BASIC_PENSION_FULL_AMOUNT,
  LAW_BASE_DATE,
} from "../../../shared/rate";
import {
  calcBasicPension,
  calcQualifyingMonths,
  FULL_MONTHS,
  type PensionInput,
  REQUIRED_MONTHS,
  STANDARD_START,
} from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const formError = getElement(document, "#formError", HTMLElement);
const result = getElement(document, "#result", HTMLElement);

const show = (id: string, text: string) => {
  getElement(document, `#${id}`, HTMLElement).textContent = text;
};

const readInput = (): PensionInput | null => {
  const values = readNumberFields(form, [
    "paid",
    "fullExempt",
    "threeQuarterExempt",
    "halfExempt",
    "quarterExempt",
    "postponed",
    "additional",
    "startYears",
    "startExtraMonths",
  ]);
  if (values === null) return null;
  const { postponed, additional, startYears, startExtraMonths, ...months } =
    values;
  return {
    months,
    postponedMonths: postponed,
    additionalMonths: additional,
    startMonth: startYears * 12 + startExtraMonths,
  };
};

/** 複数の入力欄を組み合わせて確かめる。問題がなければ空文字を返す */
const getFormError = (input: PensionInput): string => {
  const { months, additionalMonths, startMonth } = input;
  const qualifyingMonths = calcQualifyingMonths(input);
  if (qualifyingMonths > FULL_MONTHS) {
    return `付加保険料を除く月数の合計は、${FULL_MONTHS}か月以下にしてください（現在は${qualifyingMonths}か月）`;
  }
  if (additionalMonths > months.paid) {
    return "付加保険料の月数は、納付の月数以下にしてください";
  }
  if (startMonth > STANDARD_START && startMonth < 66 * 12) {
    return "繰下げができるのは66歳からです。65歳0か月か、66歳以上にしてください";
  }
  if (startMonth > 75 * 12) {
    return "受け取り始める年齢は、75歳0か月以下にしてください";
  }
  if (qualifyingMonths < REQUIRED_MONTHS) {
    return `受給資格期間が${qualifyingMonths}か月で、10年（${REQUIRED_MONTHS}か月）に足りないため、受け取れません`;
  }
  return "";
};

const update = () => {
  const input = readInput();
  const error = input === null ? "" : getFormError(input);
  // 同じ文言を書き直すと読み上げが繰り返されるため、変わったときだけ更新する
  if (formError.textContent !== error) formError.textContent = error;
  result.hidden = input === null || error !== "";
  if (input === null || error !== "") return;

  const pension = calcBasicPension(input);
  const { adjustmentRate } = pension;
  const sign = adjustmentRate < 0 ? "−" : "＋";
  const rate = `${formatNumber(Math.abs(adjustmentRate), 1)}%`;
  const adjustment =
    adjustmentRate === 0 ? "" : ` ×（100% ${sign} ${rate}）`;
  const countedMonths = `${formatNumber(pension.countedMonths, 3)}か月`;

  show("countedMonthsFormula", "免除された月は、割合に応じて減らして数える");
  show("countedMonths", countedMonths);
  show(
    "standardAmountFormula",
    `${formatYen(BASIC_PENSION_FULL_AMOUNT)} × ${countedMonths} ÷ ${FULL_MONTHS}か月`,
  );
  show("standardAmount", formatYen(pension.standardAmount));
  show(
    "adjustmentRateFormula",
    adjustmentRate === 0
      ? "65歳から受け取るので、増減なし"
      : `${adjustmentRate < 0 ? "繰上げ" : "繰下げ"}${Math.abs(input.startMonth - STANDARD_START)}か月`,
  );
  show("adjustmentRate", adjustmentRate === 0 ? "0%" : `${sign}${rate}`);
  show(
    "basicPensionFormula",
    `${formatYen(pension.standardAmount)}${adjustment}`,
  );
  show("basicPension", formatYen(pension.basicPension));
  show(
    "additionalPensionFormula",
    `${formatYen(ADDITIONAL_PENSION_PER_MONTH)} × ${input.additionalMonths}か月${adjustment}`,
  );
  show("additionalPension", formatYen(pension.additionalPension));
  show("total", formatYen(pension.total));
};

show("lawBaseDate", LAW_BASE_DATE);
form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
