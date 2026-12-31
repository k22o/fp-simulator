import { expect, test } from "vitest";
import { calcBuildingLimits, type SiteInput } from "./calc";

const site: SiteInput = {
  siteArea: 300,
  coverageRatio: 60,
  fireRelaxation: "none",
  isCorner: false,
  floorAreaRatio: 200,
  roadWidth: 4.5,
  zoneType: "residential",
};

test("敷地面積に、建蔽率と、小さいほうの容積率を掛ける", () => {
  expect(calcBuildingLimits(site)).toEqual({
    isCoverageUnlimited: false,
    coverageRatio: 60,
    buildingArea: 180,
    roadRatio: 180, // 4.5 × 4/10
    floorAreaRatio: 180,
    totalFloorArea: 540,
  });
});

test.each([
  { fireRelaxation: "quasiFire", isCorner: false, expected: 70 },
  { fireRelaxation: "none", isCorner: true, expected: 70 },
  { fireRelaxation: "fire", isCorner: true, expected: 80 },
] as const)(
  "建蔽率の緩和は10%ずつ加える（$fireRelaxation、角地: $isCorner）",
  ({ expected, ...relaxation }) => {
    const { coverageRatio } = calcBuildingLimits({ ...site, ...relaxation });
    expect(coverageRatio).toBe(expected);
  },
);

test.each([
  { fireRelaxation: "fire", isCorner: false, expected: [true, 100] },
  { fireRelaxation: "fire", isCorner: true, expected: [true, 100] },
  { fireRelaxation: "quasiFire", isCorner: false, expected: [false, 90] },
  // 制限がないのではなく、緩和を足した結果が100%になる
  { fireRelaxation: "quasiFire", isCorner: true, expected: [false, 100] },
] as const)(
  "指定建蔽率80%で制限がなくなるのは、防火地域だけ（$fireRelaxation、角地: $isCorner）",
  ({ expected, ...relaxation }) => {
    const { isCoverageUnlimited, coverageRatio } = calcBuildingLimits({
      ...site,
      coverageRatio: 80,
      ...relaxation,
    });
    expect([isCoverageUnlimited, coverageRatio]).toEqual(expected);
  },
);

test("住居系以外は、道路の幅に6/10を掛ける", () => {
  const { roadRatio, floorAreaRatio } = calcBuildingLimits({
    ...site,
    zoneType: "other",
  });
  expect(roadRatio).toBe(270);
  expect(floorAreaRatio).toBe(200);
});

test("前面道路の幅が12m以上なら、指定容積率をそのまま使う", () => {
  const wide = { ...site, floorAreaRatio: 600 };
  expect(calcBuildingLimits({ ...wide, roadWidth: 12 })).toMatchObject({
    roadRatio: null,
    floorAreaRatio: 600,
  });
  expect(calcBuildingLimits({ ...wide, roadWidth: 11.9 })).toMatchObject({
    roadRatio: 476,
    floorAreaRatio: 476,
  });
});
