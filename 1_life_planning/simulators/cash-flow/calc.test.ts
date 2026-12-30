import { expect, test } from "vitest";
import { buildCashFlow, nextBalance, projectAmount } from "./calc";

test("基準年の金額に、（1 + 変動率）を年数分だけ掛ける", () => {
  // 240 × 1.02^3 = 254.68… → 255
  expect(projectAmount({ amount: 240, rate: 0.02 }, 3)).toBe(255);
  expect(projectAmount({ amount: 240, rate: 0 }, 3)).toBe(240);
  expect(projectAmount({ amount: 240, rate: -0.1 }, 1)).toBe(216);
});

test("小数の誤差があっても、ちょうど0.5は切り上げる", () => {
  expect(projectAmount({ amount: 50, rate: 0.15 }, 1)).toBe(58);
  expect(projectAmount({ amount: 250, rate: 0.01 }, 1)).toBe(253);
});

test("前年の残高だけに運用利率を掛け、年間収支を足す", () => {
  expect(nextBalance(500, 0.01, 60)).toBe(565);
  expect(nextBalance(500, 0.01, -60)).toBe(445);
});

test("負の残高は、符号を除いた大きさで四捨五入する", () => {
  expect(nextBalance(50, 0.01, -111)).toBe(-61); // -60.5
  expect(nextBalance(40, 0.01, -40.8)).toBe(0); // -0.4。-0にしない
});

test("基準年から指定した年数後までの表を作る", () => {
  const table = buildCashFlow(
    {
      income: { amount: 500, rate: 0.01 },
      livingCost: { amount: 240, rate: 0.02 },
      otherCost: { amount: 200, rate: 0 },
      balance: { amount: 500, rate: 0.01 },
    },
    4,
  );
  expect(table.map(({ income }) => income)).toEqual([500, 505, 510, 515, 520]);
  expect(table.map(({ livingCost }) => livingCost)).toEqual([
    240, 245, 250, 255, 260,
  ]);
  expect(table.map(({ totalCost }) => totalCost)).toEqual([
    440, 445, 450, 455, 460,
  ]);
  expect(table.map(({ net }) => net)).toEqual([60, 60, 60, 60, 60]);
  expect(table.map(({ balance }) => balance)).toEqual([500, 565, 631, 697, 764]);
});
