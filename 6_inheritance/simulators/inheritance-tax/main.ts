import { getElement } from "../../../shared/dom";
import { formatNumber, formatYen } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import {
  INHERITANCE_TAX_BASIC_DEDUCTION,
  LAW_BASE_DATE,
} from "../../../shared/rate";
import { calcInheritanceTax, type HeirType } from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const heirs = getElement(form, "#heirs", HTMLSelectElement);
const heirCountField = getElement(form, "#heirCountField", HTMLElement);
const result = getElement(document, "#result", HTMLElement);
const tableBody = getElement(result, "#tableBody", HTMLTableSectionElement);

const HEIR_NAMES = {
  spouse: "配偶者",
  child: "子",
  parent: "父母",
  sibling: "兄弟姉妹",
} as const;

/** 選択肢の値は「配偶者の有無-配偶者以外の相続人」（例: spouse-child） */
const readHeirs = () => {
  const [spouse, heirType] = heirs.value.split("-");
  return {
    hasSpouse: spouse === "spouse",
    heirType: heirType as HeirType,
  };
};

const readInput = () => {
  const { hasSpouse, heirType } = readHeirs();
  const isSpouseOnly = heirType === "none";
  heirCountField.hidden = isSpouseOnly;

  // 使わない人数の欄は、不正な値でも計算を止めないように読まない
  const values: { estate: number; heirCount?: number } | null = isSpouseOnly
    ? readNumberFields(form, ["estate"])
    : readNumberFields(form, ["estate", "heirCount"]);
  if (values === null) return null;
  return {
    estate: values.estate * 10_000,
    hasSpouse,
    heirType,
    heirCount: values.heirCount ?? 0,
  };
};

const show = (id: string, text: string) => {
  getElement(document, `#${id}`, HTMLElement).textContent = text;
};

const createRow = (
  row: ReturnType<typeof calcInheritanceTax>["rows"][number],
): HTMLTableRowElement => {
  const { numerator, denominator } = row.share;
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.className = "dataTable__cell dataTable__cell--heading";
  heading.textContent = `${HEIR_NAMES[row.type]}（${row.count}人）`;

  const cells = [
    denominator === 1 ? "全部" : `${numerator}/${denominator}`,
    formatYen(row.amount),
    `${row.rate}%`,
    formatYen(row.deduction),
    formatYen(row.tax),
  ].map((text) => {
    const cell = document.createElement("td");
    cell.className = "dataTable__cell";
    cell.textContent = text;
    return cell;
  });

  const tableRow = document.createElement("tr");
  tableRow.append(heading, ...cells);
  return tableRow;
};

const update = () => {
  const input = readInput();
  result.hidden = input === null;
  if (input === null) return;

  const tax = calcInheritanceTax(input);
  const { base, perHeir } = INHERITANCE_TAX_BASIC_DEDUCTION;
  show(
    "basicDeductionFormula",
    `${formatNumber(base / 10_000)}万円 ＋ ${formatNumber(perHeir / 10_000)}万円 × ${tax.heirCount}人`,
  );
  show("basicDeduction", formatYen(tax.basicDeduction));
  show("taxableEstate", formatYen(tax.taxableEstate));
  show(
    "totalTaxFormula",
    tax.rows
      .map((row) => `${formatYen(row.tax)} × ${row.count}人`)
      .join(" ＋ "),
  );
  show("totalTax", formatYen(tax.totalTax));
  tableBody.replaceChildren(...tax.rows.map(createRow));
};

show("lawBaseDate", LAW_BASE_DATE);
form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
