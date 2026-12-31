import { getElement } from "../../../shared/dom";
import { formatNumber, formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import { LAW_BASE_DATE, RECONSTRUCTION_TAX_RATE } from "../../../shared/rate";
import { calcIncomeTax } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);

const show = (id: string, text: string) => {
  getElement(document, `#${id}`, HTMLElement).textContent = text;
};

const update = () => {
  const values = readNumberFields(form, ["income"]);
  result.hidden = values === null;
  if (values === null) return;

  const tax = calcIncomeTax(values.income);
  show("rate", `${tax.rate}%`);
  show("deduction", `控除額 ${formatYen(tax.deduction)}`);
  show(
    "incomeTaxFormula",
    `${formatYen(tax.taxableIncome)} × ${tax.rate}% − ${formatYen(tax.deduction)}`,
  );
  show("incomeTax", formatYen(tax.incomeTax));
  show(
    "reconstructionTaxFormula",
    `${formatYen(tax.incomeTax)} × ${formatNumber(RECONSTRUCTION_TAX_RATE, 1)}%`,
  );
  show("reconstructionTax", formatYen(tax.reconstructionTax));
  show("total", formatYen(tax.total));
};

show("lawBaseDate", LAW_BASE_DATE);
form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
