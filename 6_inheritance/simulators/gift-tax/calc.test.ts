import { expect, test } from "vitest";
import { GIFT_TAX_BRACKETS } from "../../../shared/rate";
import { calcGiftTax } from "./calc";

test("国税庁の計算例（一般贈与財産500万円）と一致する", () => {
  expect(calcGiftTax({ general: 5_000_000, special: 0 })).toMatchObject({
    taxable: 3_900_000,
    general: { rate: 20, deduction: 250_000, tax: 530_000 },
    special: { tax: 0 },
    tax: 530_000,
  });
});

test("国税庁の計算例（特例贈与財産500万円）と一致する", () => {
  expect(calcGiftTax({ general: 0, special: 5_000_000 })).toMatchObject({
    taxable: 3_900_000,
    general: { tax: 0 },
    special: { rate: 15, deduction: 100_000, tax: 485_000 },
    tax: 485_000,
  });
});

test("国税庁の計算例（一般100万円と特例400万円）と一致する", () => {
  expect(calcGiftTax({ general: 1_000_000, special: 4_000_000 })).toMatchObject(
    { general: { tax: 106_000 }, special: { tax: 388_000 }, tax: 494_000 },
  );
});

test("贈与税額は100円未満を切り捨てる", () => {
  // 112万円 × 2/7 ＋ 88万円 × 5/7 ＝ 948,571.4…円
  expect(calcGiftTax({ general: 2_000_000, special: 5_000_000 }).tax).toBe(
    948_500,
  );
});

test("合計が基礎控除額以下なら、税額は0円になる", () => {
  expect(calcGiftTax({ general: 0, special: 0 }).tax).toBe(0);
  expect(calcGiftTax({ general: 600_000, special: 500_000 }).tax).toBe(0);
  expect(calcGiftTax({ general: 610_000, special: 500_000 }).tax).toBe(1_000);
});

test.each(["general", "special"] as const)(
  "速算表（%s）は、区分の境目で税額がつながる",
  (type) => {
    const brackets = GIFT_TAX_BRACKETS[type];
    brackets.slice(1).forEach(({ rate, deduction }, index) => {
      const lower = brackets[index]!;
      expect((lower.max * rate) / 100 - deduction).toBe(
        (lower.max * lower.rate) / 100 - lower.deduction,
      );
    });
  },
);
