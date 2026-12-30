import { expect, test } from "vitest";
import { calcStockIndicators } from "./calc";

test("株価と1株当たりの金額から、5つの指標を求める", () => {
  expect(
    calcStockIndicators({
      price: 2000,
      earnings: 125,
      netAssets: 1600,
      dividend: 50,
    }),
  ).toEqual({
    per: 16,
    pbr: 1.25,
    roe: 7.81, // 7.8125
    dividendYield: 2.5,
    payoutRatio: 40,
  });
});

test("無配なら、配当利回りと配当性向は0%になる", () => {
  const { dividendYield, payoutRatio } = calcStockIndicators({
    price: 2000,
    earnings: 125,
    netAssets: 1600,
    dividend: 0,
  });
  expect(dividendYield).toBe(0);
  expect(payoutRatio).toBe(0);
});
