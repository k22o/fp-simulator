import { expect, test } from "vitest";
import { roundTo } from "./round";

test("指定した桁数に四捨五入する", () => {
  expect(roundTo(254.68992, 0)).toBe(255);
  expect(roundTo(1.2189944, 3)).toBe(1.219);
});

test("小数の誤差があっても、ちょうど5は切り上げる", () => {
  expect(roundTo(50 * 1.15, 0)).toBe(58); // 57.49999…
  expect(roundTo(1.005, 2)).toBe(1.01); // 1.00499…
});

test("負の数は、符号を除いた大きさで四捨五入する", () => {
  expect(roundTo(-60.5, 0)).toBe(-61);
  expect(roundTo(-0.4, 0)).toBe(0); // -0にしない
});
