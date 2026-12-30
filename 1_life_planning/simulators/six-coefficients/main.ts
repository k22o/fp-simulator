import { getElement } from "../../../shared/dom";
import { formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import {
  applyCoefficient,
  type Coefficient,
  COEFFICIENTS,
  roundCoefficient,
} from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);
const list = getElement(result, "#resultList", HTMLElement);
const template = getElement(document, "#cardTemplate", HTMLTemplateElement);

const createCard = (
  { name, from, to, compute }: Coefficient,
  amount: number,
  rate: number,
  years: number,
): DocumentFragment => {
  const exact = compute(rate, years);
  const rounded = roundCoefficient(exact);
  const card = document.importNode(template.content, true);
  const setText = (key: string, text: string) => {
    getElement(card, `[data-text="${key}"]`, HTMLElement).textContent = text;
  };
  setText("name", name);
  setText("usage", `${from} → ${to}`);
  setText("coefficient", rounded.toFixed(3));
  setText("amount", formatYen(applyCoefficient(amount, rounded)));
  setText("exactAmount", formatYen(applyCoefficient(amount, exact)));
  return card;
};

const update = () => {
  const values = readNumberFields(form, ["amount", "rate", "years"]);
  result.hidden = values === null;
  if (values === null) return;

  list.replaceChildren(
    ...COEFFICIENTS.map((coefficient) =>
      createCard(coefficient, values.amount, values.rate / 100, values.years),
    ),
  );
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
