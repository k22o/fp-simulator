/**
 * 法令で決まる数値。試験の法令基準日が変わったら、このファイルを更新する。
 * 率はすべて%、金額はすべて円。
 */

/** 2026年6月1日〜2027年3月24日の2級・3級の基準日。https://www.kinzai.or.jp/exam-fp/law/ */
export const LAW_BASE_DATE = "2026年4月1日";

/**
 * 所得税の速算表。maxは課税所得金額の上限で、その金額を含む（所得税法89条）。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm
 */
export const INCOME_TAX_BRACKETS = [
  { max: 1_950_000, rate: 5, deduction: 0 },
  { max: 3_300_000, rate: 10, deduction: 97_500 },
  { max: 6_950_000, rate: 20, deduction: 427_500 },
  { max: 9_000_000, rate: 23, deduction: 636_000 },
  { max: 18_000_000, rate: 33, deduction: 1_536_000 },
  { max: 40_000_000, rate: 40, deduction: 2_796_000 },
  { max: Infinity, rate: 45, deduction: 4_796_000 },
] as const;

/**
 * 復興特別所得税の税率。所得税額に掛ける。
 * 2027年分からは1.1%に下がり、防衛特別所得税1%が加わる（合計は2.1%のまま）。
 */
export const RECONSTRUCTION_TAX_RATE = 2.1;
