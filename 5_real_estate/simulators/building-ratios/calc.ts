import { roundTo } from "../../../shared/round";

/** 防火地域などによる建蔽率の緩和。fireは防火地域、quasiFireは準防火地域 */
export type FireRelaxation = "none" | "fire" | "quasiFire";

export type ZoneType = "residential" | "other";

/** 面積は㎡、率は% */
export type SiteInput = {
  siteArea: number;
  /** 指定建蔽率 */
  coverageRatio: number;
  fireRelaxation: FireRelaxation;
  /** 特定行政庁が指定する角地か */
  isCorner: boolean;
  /** 指定容積率 */
  floorAreaRatio: number;
  /** 前面道路の幅（m） */
  roadWidth: number;
  zoneType: ZoneType;
};

const RELAXATION = 10;

/** 前面道路がこの幅（m）以上なら、道路の幅による容積率の制限を受けない */
const UNRESTRICTED_ROAD_WIDTH = 12;

/** 道路の幅1m当たりの容積率（%）。住居系は4/10、それ以外は6/10 */
const ROAD_RATIO: Record<ZoneType, number> = { residential: 40, other: 60 };

/** 指定建蔽率80%の防火地域に耐火建築物等を建てる場合は、建蔽率の制限がない */
const isCoverageUnlimited = ({ coverageRatio, fireRelaxation }: SiteInput) =>
  coverageRatio === 80 && fireRelaxation === "fire";

const calcCoverageRatio = (site: SiteInput): number =>
  isCoverageUnlimited(site)
    ? 100
    : site.coverageRatio +
      (site.fireRelaxation === "none" ? 0 : RELAXATION) +
      (site.isCorner ? RELAXATION : 0);

/** 面積と、道路の幅から求める容積率は、小数点以下第3位を四捨五入する */
export const calcBuildingLimits = (site: SiteInput) => {
  const { siteArea, floorAreaRatio, roadWidth, zoneType } = site;
  const coverageRatio = calcCoverageRatio(site);
  /** 前面道路の幅による容積率。制限を受けない場合はnull */
  const roadRatio =
    roadWidth >= UNRESTRICTED_ROAD_WIDTH
      ? null
      : roundTo(roadWidth * ROAD_RATIO[zoneType], 2);
  const appliedFloorAreaRatio = Math.min(floorAreaRatio, roadRatio ?? Infinity);

  return {
    isCoverageUnlimited: isCoverageUnlimited(site),
    coverageRatio,
    buildingArea: roundTo((siteArea * coverageRatio) / 100, 2),
    roadRatio,
    floorAreaRatio: appliedFloorAreaRatio,
    totalFloorArea: roundTo((siteArea * appliedFloorAreaRatio) / 100, 2),
  };
};
