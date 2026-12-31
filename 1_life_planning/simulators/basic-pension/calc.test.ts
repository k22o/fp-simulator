import { expect, test } from "vitest";
import {
  calcBasicPension,
  calcQualifyingMonths,
  type PensionInput,
} from "./calc";

const createMonths = (
  months: Partial<PensionInput["months"]>,
): PensionInput["months"] => ({
  paid: 0,
  quarterExempt: 0,
  halfExempt: 0,
  threeQuarterExempt: 0,
  fullExempt: 0,
  ...months,
});

const calc = (
  months: Partial<PensionInput["months"]>,
  others: Partial<PensionInput> = {},
) =>
  calcBasicPension({
    months: createMonths(months),
    postponedMonths: 0,
    additionalMonths: 0,
    startMonth: 65 * 12,
    ...others,
  });

test("日本年金機構の例と一致する", () => {
  expect(calc({ paid: 480 }).total).toBe(847_300);
  expect(calc({ fullExempt: 480 }).total).toBe(423_650);
  expect(calc({ paid: 120 }).total).toBe(211_825); // 約21.2万円
});

test("免除された月は、割合に応じて減らして数える", () => {
  expect(calc({ quarterExempt: 80 }).countedMonths).toBe(70);
  expect(calc({ halfExempt: 80 }).countedMonths).toBe(60);
  expect(calc({ threeQuarterExempt: 80 }).countedMonths).toBe(50);
  expect(calc({ fullExempt: 80 }).countedMonths).toBe(40);
});

test("納付猶予の月は、受給資格期間だけに数える", () => {
  const months = createMonths({ paid: 420, fullExempt: 24 });
  expect(calcQualifyingMonths({ months, postponedMonths: 36 })).toBe(480);
  expect(calc(months, { postponedMonths: 36 })).toMatchObject({
    countedMonths: 432,
    total: 762_570, // 847,300円 × 432/480
  });
});

test.each([
  [60, 0, -24],
  [63, 4, -8],
  [65, 0, 0],
  [66, 0, 8.4],
  [70, 0, 42],
  [75, 0, 84],
])("%i歳%iか月から受け取ると、%f%%増減する", (years, extraMonths, rate) => {
  expect(
    calc({ paid: 480 }, { startMonth: years * 12 + extraMonths })
      .adjustmentRate,
  ).toBe(rate);
});

test("付加年金も、繰上げ・繰下げで同じ率だけ増減する", () => {
  expect(
    calc({ paid: 480 }, { additionalMonths: 120, startMonth: 70 * 12 }),
  ).toMatchObject({
    standardAmount: 847_300,
    basicPension: 1_203_166,
    additionalPension: 34_080, // 24,000円 × 1.42
    total: 1_237_246,
  });
  expect(
    calc({ paid: 480 }, { additionalMonths: 120, startMonth: 60 * 12 }).total,
  ).toBe(643_948 + 18_240);
});
