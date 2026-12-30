import { expect, test } from "vitest";
import { type BondInput, calcBondYields } from "./calc";

const bond: BondInput = {
  couponRate: 1.2,
  issuePrice: 99,
  term: 10,
  purchasePrice: 98,
  remainingYears: 5,
  salePrice: 99,
  holdingYears: 2,
};

test("表面利率・価格・期間から、4つの利回りを求める", () => {
  expect(calcBondYields(bond)).toEqual({
    subscriber: 1.31, // (1.2 + 1 / 10) / 99 = 1.3131…%
    maturity: 1.63, // (1.2 + 2 / 5) / 98 = 1.6326…%
    holding: 1.73, // (1.2 + 1 / 2) / 98 = 1.7346…%
    direct: 1.22, // 1.2 / 98 = 1.2244…%
  });
});

test("額面より高く買って償還まで持つと、差損の分だけ利回りが下がる", () => {
  const { maturity, direct } = calcBondYields({ ...bond, purchasePrice: 102 });
  expect(maturity).toBe(0.78); // (1.2 - 2 / 5) / 102 = 0.7843…%
  expect(direct).toBe(1.18); // 1.2 / 102 = 1.1764…%
});

test("差損が利子を上回ると、利回りはマイナスになる", () => {
  const { holding } = calcBondYields({ ...bond, salePrice: 94 });
  expect(holding).toBe(-0.82); // (1.2 - 4 / 2) / 98 = -0.8163…%
});

test("額面と同じ価格で買って償還まで持つと、利回りは表面利率と等しい", () => {
  const { maturity, direct } = calcBondYields({ ...bond, purchasePrice: 100 });
  expect(maturity).toBe(1.2);
  expect(direct).toBe(1.2);
});
