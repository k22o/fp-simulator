import { getElement } from "../../../shared/dom";
import { formatYen } from "../../../shared/format";
import { readNumberField } from "../../../shared/numberField";
import {
  applyCoefficient,
  type Coefficient,
  COEFFICIENTS,
  roundCoefficient,
} from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const amountInput = getElement(form, "#amount", HTMLInputElement);
const rateInput = getElement(form, "#rate", HTMLInputElement);
const yearsInput = getElement(form, "#years", HTMLInputElement);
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
  const amount = readNumberField(amountInput);
  const ratePercent = readNumberField(rateInput);
  const years = readNumberField(yearsInput);

  const isInvalid = amount === null || ratePercent === null || years === null;
  result.hidden = isInvalid;
  if (isInvalid) return;

  list.replaceChildren(
    ...COEFFICIENTS.map((coefficient) =>
      createCard(coefficient, amount, ratePercent / 100, years),
    ),
  );
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
