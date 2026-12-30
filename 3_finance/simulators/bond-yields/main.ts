import { getElement } from "../../../shared/dom";
import { formatDecimal } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import { calcBondYields } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);

const update = () => {
  const values = readNumberFields(form, [
    "couponRate",
    "issuePrice",
    "term",
    "purchasePrice",
    "remainingYears",
    "salePrice",
    "holdingYears",
  ]);
  result.hidden = values === null;
  if (values === null) return;

  for (const [id, value] of Object.entries(calcBondYields(values))) {
    getElement(result, `#${id}`, HTMLElement).textContent =
      `${formatDecimal(value, 2)}%`;
  }
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
