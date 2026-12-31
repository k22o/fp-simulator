import { getElement } from "../../../shared/dom";
import { formatNumber } from "../../../shared/format";
import { readNumberFields } from "../../../shared/numberField";
import {
  calcBuildingLimits,
  type FireRelaxation,
  type ZoneType,
} from "./calc";

const form = getElement(document, "#form", HTMLFormElement);
const result = getElement(document, "#result", HTMLElement);

const readSelect = (id: string): string =>
  getElement(form, `#${id}`, HTMLSelectElement).value;

const show = (id: string, text: string) => {
  getElement(result, `#${id}`, HTMLElement).textContent = text;
};

const format = (value: number): string => formatNumber(value, 2);

const update = () => {
  const values = readNumberFields(form, [
    "siteArea",
    "coverageRatio",
    "floorAreaRatio",
    "roadWidth",
  ]);
  result.hidden = values === null;
  if (values === null) return;

  const limits = calcBuildingLimits({
    ...values,
    // 選択肢の値は、HTML側でそれぞれの型に合わせている
    fireRelaxation: readSelect("fireRelaxation") as FireRelaxation,
    isCorner: readSelect("corner") === "yes",
    zoneType: readSelect("zoneType") as ZoneType,
  });
  const added = limits.coverageRatio - values.coverageRatio;

  show(
    "coverageReason",
    limits.isCoverageUnlimited
      ? "防火地域の耐火建築物等なので、制限なし"
      : `指定建蔽率 ${values.coverageRatio}% ＋ 緩和 ${added}%`,
  );
  show("appliedCoverageRatio", `${limits.coverageRatio}%`);
  show("buildingArea", `${format(limits.buildingArea)}㎡`);
  show(
    "floorAreaReason",
    limits.roadRatio === null
      ? "前面道路の幅が12m以上なので、指定容積率のまま"
      : `指定容積率 ${format(values.floorAreaRatio)}%と、前面道路の幅による ${format(limits.roadRatio)}%の小さいほう`,
  );
  show("appliedFloorAreaRatio", `${format(limits.floorAreaRatio)}%`);
  show("totalFloorArea", `${format(limits.totalFloorArea)}㎡`);
};

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
