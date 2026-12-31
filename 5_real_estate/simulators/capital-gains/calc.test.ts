import { expect, test } from "vitest";
import { calcCapitalGainsTax, type SaleInput } from "./calc";

const calc = (sale: Partial<SaleInput>) =>
  calcCapitalGainsTax({
    price: 50_000_000,
    acquisitionCost: 30_000_000,
    sellingCost: 2_000_000,
    period: "upTo10",
    isHome: false,
    ...sale,
  });

test("国税庁の計算例（長期譲渡所得4,000万円）と一致する", () => {
  expect(
    calc({
      price: 145_000_000,
      acquisitionCost: 100_000_000,
      sellingCost: 5_000_000,
      period: "over10",
    }),
  ).toMatchObject({
    taxType: "long",
    taxableGain: 40_000_000,
    incomeTax: { tax: 6_000_000 },
    reconstructionTax: 126_000,
    residentTax: { tax: 2_000_000 },
    total: 8_126_000,
  });
});

test("国税庁の計算例（短期譲渡所得800万円）と一致する", () => {
  expect(
    calc({
      price: 10_000_000,
      acquisitionCost: 1_500_000,
      sellingCost: 500_000,
      period: "upTo5",
    }),
  ).toMatchObject({
    taxType: "short",
    taxableGain: 8_000_000,
    incomeTax: { tax: 2_400_000 },
    reconstructionTax: 50_400,
    residentTax: { tax: 720_000 },
  });
});

test("取得費が譲渡価額の5%より少なければ、5%を取得費にする", () => {
  expect(calc({ price: 30_000_000, acquisitionCost: 0 })).toMatchObject({
    acquisitionCost: 1_500_000,
    isEstimatedCost: true,
  });
  expect(calc({ price: 30_000_000, acquisitionCost: 1_500_000 })).toMatchObject(
    { acquisitionCost: 1_500_000, isEstimatedCost: false },
  );
});

test("マイホームは、所有期間に関係なく3,000万円まで控除する", () => {
  expect(calc({ isHome: true, period: "upTo5" })).toMatchObject({
    gain: 18_000_000,
    specialDeduction: 18_000_000,
    taxType: "short",
    total: 0,
  });
  expect(calc({ isHome: true, price: 82_000_000 })).toMatchObject({
    specialDeduction: 30_000_000,
    taxType: "long",
    taxableGain: 20_000_000,
  });
});

test("所有期間が10年を超えるマイホームは、6,000万円まで軽減税率になる", () => {
  const home = { isHome: true, period: "over10" } as const;
  expect(calc({ ...home, price: 122_000_000 })).toMatchObject({
    taxType: "reduced",
    taxableGain: 60_000_000,
    incomeTax: { rate: 10, tax: 6_000_000 },
    residentTax: { rate: 4, tax: 2_400_000 },
  });
  expect(calc({ ...home, price: 142_000_000 })).toMatchObject({
    taxableGain: 80_000_000,
    incomeTax: { rate: 15, tax: 9_000_000 }, // 2,000万円 × 15% ＋ 600万円
    residentTax: { rate: 5, tax: 3_400_000 }, // 2,000万円 × 5% ＋ 240万円
  });
});

test("赤字なら、税額は0円になる", () => {
  expect(calc({ price: 20_000_000, isHome: true })).toMatchObject({
    gain: -12_000_000,
    specialDeduction: 0,
    taxableGain: 0,
    total: 0,
  });
});

test("課税譲渡所得金額は1,000円未満を切り捨てる", () => {
  // 取得費は 10,010,000円 × 5% ＝ 500,500円
  expect(
    calc({ price: 10_010_000, acquisitionCost: 0, sellingCost: 0 }),
  ).toMatchObject({ gain: 9_509_500, taxableGain: 9_509_000 });
});
