import { expect, test } from "vitest";
import { calcInheritanceTax, type InheritanceInput } from "./calc";

const input: InheritanceInput = {
  estate: 200_000_000,
  hasSpouse: true,
  heirType: "child",
  heirCount: 2,
};

test("国税庁の計算例（課税遺産総額1億5,200万円、妻と子2人）と一致する", () => {
  const result = calcInheritanceTax(input);
  expect(result).toMatchObject({
    heirCount: 3,
    basicDeduction: 48_000_000,
    taxableEstate: 152_000_000,
    totalTax: 27_000_000,
  });
  expect(result.rows).toMatchObject([
    { type: "spouse", amount: 76_000_000, rate: 30, tax: 15_800_000 },
    { type: "child", amount: 38_000_000, rate: 20, tax: 5_600_000 },
  ]);
});

test.each([
  { hasSpouse: true, heirType: "child", heirCount: 3, shares: ["1/2", "1/6"] },
  { hasSpouse: true, heirType: "parent", heirCount: 2, shares: ["2/3", "1/6"] },
  {
    hasSpouse: true,
    heirType: "sibling",
    heirCount: 2,
    shares: ["3/4", "1/8"],
  },
  { hasSpouse: true, heirType: "none", heirCount: 0, shares: ["1/1"] },
  { hasSpouse: false, heirType: "sibling", heirCount: 3, shares: ["1/3"] },
] as const)(
  "法定相続分: 配偶者 $hasSpouse、$heirType $heirCount人",
  ({ shares, ...heirs }) => {
    const { rows } = calcInheritanceTax({ ...input, ...heirs });
    expect(
      rows.map(({ share }) => `${share.numerator}/${share.denominator}`),
    ).toEqual(shares);
  },
);

test("基礎控除額以下なら、税額は0円になる", () => {
  expect(calcInheritanceTax({ ...input, estate: 48_000_000 }).totalTax).toBe(0);
  expect(calcInheritanceTax({ ...input, estate: 0 })).toMatchObject({
    taxableEstate: 0,
    totalTax: 0,
  });
});

test("取得金額は1,000円未満、総額は100円未満を切り捨てる", () => {
  // 課税遺産総額は1億円 − 4,800万円 = 5,200万円。子3人だけで分ける
  const { rows, totalTax } = calcInheritanceTax({
    ...input,
    estate: 100_000_000,
    hasSpouse: false,
    heirCount: 3,
  });
  expect(rows[0]).toMatchObject({ amount: 17_333_000, tax: 2_099_950 });
  expect(totalTax).toBe(6_299_800); // 6,299,850
});
