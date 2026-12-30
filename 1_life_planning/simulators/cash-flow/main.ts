import { getElement } from "../../../shared/dom";
import { formatNumber } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import { buildCashFlow, type CashFlowYear } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);
const headRow = getElement(result, "#headRow", HTMLTableRowElement);

const ROW_KEYS = [
  "income",
  "livingCost",
  "otherCost",
  "totalCost",
  "net",
  "balance",
] as const satisfies readonly (keyof CashFlowYear)[];

/** 行の先頭にある見出しを残し、残りのセルを入れ替える */
const replaceCells = (row: HTMLTableRowElement, cells: HTMLElement[]) => {
  row.replaceChildren(...[...row.children].slice(0, 1), ...cells);
};

const createYearHeading = (year: number): HTMLElement => {
  const cell = document.createElement("th");
  cell.scope = "col";
  cell.className = "dataTable__cell";
  cell.textContent = year === 0 ? "基準年" : `${year}年後`;
  return cell;
};

const createAmountCell = (amount: number): HTMLElement => {
  const cell = document.createElement("td");
  cell.className = "dataTable__cell";
  cell.textContent = formatNumber(amount);
  return cell;
};

const update = () => {
  const values = readNumberFields(form, [
    "income",
    "incomeRate",
    "livingCost",
    "livingCostRate",
    "otherCost",
    "otherCostRate",
    "balance",
    "balanceRate",
    "years",
  ]);
  result.hidden = values === null;
  if (values === null) return;

  const table = buildCashFlow(
    {
      income: { amount: values.income, rate: values.incomeRate / 100 },
      livingCost: {
        amount: values.livingCost,
        rate: values.livingCostRate / 100,
      },
      otherCost: { amount: values.otherCost, rate: values.otherCostRate / 100 },
      balance: { amount: values.balance, rate: values.balanceRate / 100 },
    },
    values.years,
  );

  replaceCells(
    headRow,
    table.map((_, year) => createYearHeading(year)),
  );
  for (const key of ROW_KEYS) {
    replaceCells(
      getElement(result, `[data-row="${key}"]`, HTMLTableRowElement),
      table.map((year) => createAmountCell(year[key])),
    );
  }
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
