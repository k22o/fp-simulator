import { getElement } from "../../../shared/dom";
import { formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import { GIFT_TAX_BASIC_DEDUCTION, LAW_BASE_DATE } from "../../../shared/rate";
import { calcGiftTax, type GiftType } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);

const show = (id: string, text: string) => {
  getElement(document, `#${id}`, HTMLElement).textContent = text;
};

const update = () => {
  const values = readNumberFields(form, ["special", "general"]);
  result.hidden = values === null;
  if (values === null) return;

  const gifts = {
    general: values.general * 10_000,
    special: values.special * 10_000,
  };
  const giftTax = calcGiftTax(gifts);
  const isMixed = gifts.general > 0 && gifts.special > 0;

  /** もらっていない種類のカードは隠す */
  const showPart = (type: GiftType) => {
    const { rate, deduction, tax } = giftTax[type];
    getElement(result, `#${type}Card`, HTMLElement).hidden = gifts[type] === 0;
    const formula = `${formatYen(giftTax.taxable)} × ${rate}% − ${formatYen(deduction)}`;
    show(
      `${type}TaxFormula`,
      isMixed
        ? `（${formula}） × ${formatYen(gifts[type])} ÷ ${formatYen(giftTax.total)}`
        : formula,
    );
    show(`${type}Tax`, formatYen(tax));
  };

  show(
    "taxableFormula",
    `${formatYen(giftTax.total)} − 基礎控除額 ${formatYen(GIFT_TAX_BASIC_DEDUCTION)}`,
  );
  show("taxable", formatYen(giftTax.taxable));
  showPart("special");
  showPart("general");
  show("taxFormula", isMixed ? "特例贈与財産の分 ＋ 一般贈与財産の分" : "");
  show("tax", formatYen(giftTax.tax));
};

show("lawBaseDate", LAW_BASE_DATE);
form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
