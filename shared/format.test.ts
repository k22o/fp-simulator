import { expect, test } from "vitest";
import { formatYen } from "./format";

test("円は3桁ごとに区切る", () => {
  expect(formatYen(1_219_000)).toBe("1,219,000円");
});
