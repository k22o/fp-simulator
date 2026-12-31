import { getElement } from "../../../shared/dom";
import { formatNumber, formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import {
  ESTIMATED_ACQUISITION_COST_RATE,
  LAW_BASE_DATE,
  RECONSTRUCTION_TAX_RATE,
} from "../../../shared/rate";
import { calcCapitalGainsTax, type OwnershipPeriod } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const period = getElement(form, "#period", HTMLSelectElement);
const property = getElement(form, "#property", HTMLSelectElement);
const result = getElement(document, "#result", HTMLElement);

const TAX_TYPE_NAMES = {
  short: "短期譲渡所得",
  long: "長期譲渡所得",
  reduced: "長期譲渡所得（マイホームの軽減税率）",
} as const;

const show = (id: string, text: string) => {
  getElement(document, `#${id}`, HTMLElement).textContent = text;
};

const update = () => {
  const values = readNumberFields(form, [
    "price",
    "acquisitionCost",
    "sellingCost",
  ]);
  result.hidden = values === null;
  if (values === null) return;

  const price = values.price * 10_000;
  const sellingCost = values.sellingCost * 10_000;
  const tax = calcCapitalGainsTax({
    price,
    acquisitionCost: values.acquisitionCost * 10_000,
    sellingCost,
    period: period.value as OwnershipPeriod,
    isHome: property.value === "home",
  });

  const showTax = (
    id: "incomeTax" | "residentTax",
    { rate, deduction, tax: amount }: typeof tax.incomeTax,
  ) => {
    const formula = `${formatYen(tax.taxableGain)} × ${rate}%`;
    show(
      `${id}Formula`,
      deduction === 0 ? formula : `${formula} − ${formatYen(deduction)}`,
    );
    show(id, formatYen(amount));
  };

  show(
    "summary",
    `${TAX_TYPE_NAMES[tax.taxType]}として計算しています。` +
      (tax.isEstimatedCost
        ? `取得費には、譲渡価額の${ESTIMATED_ACQUISITION_COST_RATE}%（概算取得費）を使っています。`
        : ""),
  );
  show(
    "gainFormula",
    `${formatYen(price)} −（${formatYen(tax.acquisitionCost)} ＋ ${formatYen(sellingCost)}）`,
  );
  show("gain", formatYen(tax.gain));
  show(
    "taxableGainFormula",
    tax.gain < 0
      ? "赤字なので0円"
      : `譲渡所得金額 − 特別控除額 ${formatYen(tax.specialDeduction)}`,
  );
  show("taxableGain", formatYen(tax.taxableGain));
  showTax("incomeTax", tax.incomeTax);
  show(
    "reconstructionTaxFormula",
    `${formatYen(tax.incomeTax.tax)} × ${formatNumber(RECONSTRUCTION_TAX_RATE, 1)}%`,
  );
  show("reconstructionTax", formatYen(tax.reconstructionTax));
  showTax("residentTax", tax.residentTax);
  show("total", formatYen(tax.total));
};

show("lawBaseDate", LAW_BASE_DATE);
form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
