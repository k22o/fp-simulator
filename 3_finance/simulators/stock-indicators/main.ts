import { getElement } from "../../../shared/dom";
import { formatDecimal } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import { calcStockIndicators } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);

const showValue = (id: string, value: number, unit: string) => {
  getElement(result, `#${id}`, HTMLElement).textContent =
    `${formatDecimal(value, 2)}${unit}`;
};

const update = () => {
  const values = readNumberFields(form, [
    "price",
    "earnings",
    "netAssets",
    "dividend",
  ]);
  result.hidden = values === null;
  if (values === null) return;

  const indicators = calcStockIndicators(values);
  showValue("per", indicators.per, "倍");
  showValue("pbr", indicators.pbr, "倍");
  showValue("roe", indicators.roe, "%");
  showValue("dividendYield", indicators.dividendYield, "%");
  showValue("payoutRatio", indicators.payoutRatio, "%");
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
