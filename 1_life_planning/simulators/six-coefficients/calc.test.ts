import { describe, expect, test } from "vitest";
import { applyCoefficient, COEFFICIENTS, roundCoefficient } from "./calc";

const computeAll = (rate: number, years: number) =>
  Object.fromEntries(
    COEFFICIENTS.map(({ name, compute }) => [
      name,
      roundCoefficient(compute(rate, years)),
    ]),
  );

describe("6つの係数", () => {
  test("年利2%・10年の係数表と一致する", () => {
    expect(computeAll(0.02, 10)).toEqual({
      終価係数: 1.219,
      現価係数: 0.82,
      年金終価係数: 10.95,
      減債基金係数: 0.091,
      年金現価係数: 8.983,
      資本回収係数: 0.111,
    });
  });

  test("年利0%では利息が付かない", () => {
    expect(computeAll(0, 10)).toEqual({
      終価係数: 1,
      現価係数: 1,
      年金終価係数: 10,
      減債基金係数: 0.1,
      年金現価係数: 10,
      資本回収係数: 0.1,
    });
  });
});

test("金額に係数を掛け、円未満を四捨五入する", () => {
  expect(applyCoefficient(1_000_000, 1.219)).toBe(1_219_000);
  expect(applyCoefficient(1_001, 0.82)).toBe(821);
});
