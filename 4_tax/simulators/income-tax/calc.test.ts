import { expect, test } from "vitest";
import { INCOME_TAX_BRACKETS } from "../../../shared/rate";
import { calcIncomeTax } from "./calc";

test("国税庁の計算例（課税所得金額700万円）と一致する", () => {
  expect(calcIncomeTax(7_000_000)).toEqual({
    taxableIncome: 7_000_000,
    rate: 23,
    deduction: 636_000,
    incomeTax: 974_000,
    reconstructionTax: 20_454,
    total: 994_454,
  });
});

test("課税所得金額は1,000円未満を、復興特別所得税は1円未満を切り捨てる", () => {
  expect(calcIncomeTax(5_000_999)).toMatchObject({
    taxableIncome: 5_000_000,
    incomeTax: 572_500,
    reconstructionTax: 12_022, // 12,022.5
  });
});

test("課税所得金額が1,000円未満なら、税額は0円になる", () => {
  expect(calcIncomeTax(999).total).toBe(0);
});

test("区分の境目で税率が切り替わる", () => {
  expect(calcIncomeTax(1_950_000).rate).toBe(5);
  expect(calcIncomeTax(1_951_000).rate).toBe(10);
  expect(calcIncomeTax(40_000_000).rate).toBe(40);
  expect(calcIncomeTax(40_001_000).rate).toBe(45);
});

test("速算表の結果は、区分ごとの税額を合計した金額と一致する", () => {
  const sumByBracket = (income: number) =>
    INCOME_TAX_BRACKETS.reduce((sum, { max, rate }, index) => {
      const min = INCOME_TAX_BRACKETS[index - 1]?.max ?? 0;
      return sum + (Math.max(0, Math.min(income, max) - min) * rate) / 100;
    }, 0);
  for (const income of [
    1_000_000, 3_000_000, 5_000_000, 8_000_000, 12_000_000, 30_000_000,
    100_000_000,
  ]) {
    expect(calcIncomeTax(income).incomeTax).toBe(sumByBracket(income));
  }
});
