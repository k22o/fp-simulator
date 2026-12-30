import { expect, test } from "vitest";
import { formatDecimal, formatYen } from "./format";

test("円は3桁ごとに区切る", () => {
  expect(formatYen(1_219_000)).toBe("1,219,000円");
});

test("小数は桁数をそろえる", () => {
  expect(formatDecimal(1_234.5, 2)).toBe("1,234.50");
});
