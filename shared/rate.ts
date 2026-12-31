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
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm
 * https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/08taikou_gaiyou.htm
 */
export const RECONSTRUCTION_TAX_RATE = 2.1;

/**
 * 相続税の基礎控除額。「base ＋ perHeir × 法定相続人の数」で求める。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm
 */
export const INHERITANCE_TAX_BASIC_DEDUCTION = {
  base: 30_000_000,
  perHeir: 6_000_000,
} as const;

/**
 * 相続税の速算表。maxは、法定相続分に応ずる取得金額の上限。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm
 */
export const INHERITANCE_TAX_BRACKETS = [
  { max: 10_000_000, rate: 10, deduction: 0 },
  { max: 30_000_000, rate: 15, deduction: 500_000 },
  { max: 50_000_000, rate: 20, deduction: 2_000_000 },
  { max: 100_000_000, rate: 30, deduction: 7_000_000 },
  { max: 200_000_000, rate: 40, deduction: 17_000_000 },
  { max: 300_000_000, rate: 45, deduction: 27_000_000 },
  { max: 600_000_000, rate: 50, deduction: 42_000_000 },
  { max: Infinity, rate: 55, deduction: 72_000_000 },
] as const;

/**
 * 贈与税（暦年課税）の基礎控除額。もらった人1人につき、1年間でこの金額。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm
 */
export const GIFT_TAX_BASIC_DEDUCTION = 1_100_000;

/**
 * 贈与税の速算表。maxは、基礎控除後の課税価格の上限。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm
 */
export const GIFT_TAX_BRACKETS = {
  /** 一般税率 */
  general: [
    { max: 2_000_000, rate: 10, deduction: 0 },
    { max: 3_000_000, rate: 15, deduction: 100_000 },
    { max: 4_000_000, rate: 20, deduction: 250_000 },
    { max: 6_000_000, rate: 30, deduction: 650_000 },
    { max: 10_000_000, rate: 40, deduction: 1_250_000 },
    { max: 15_000_000, rate: 45, deduction: 1_750_000 },
    { max: 30_000_000, rate: 50, deduction: 2_500_000 },
    { max: Infinity, rate: 55, deduction: 4_000_000 },
  ],
  /** 特例税率。1月1日に18歳以上の人が、父母や祖父母などからもらった場合に使う */
  special: [
    { max: 2_000_000, rate: 10, deduction: 0 },
    { max: 4_000_000, rate: 15, deduction: 100_000 },
    { max: 6_000_000, rate: 20, deduction: 300_000 },
    { max: 10_000_000, rate: 30, deduction: 900_000 },
    { max: 15_000_000, rate: 40, deduction: 1_900_000 },
    { max: 30_000_000, rate: 45, deduction: 2_650_000 },
    { max: 45_000_000, rate: 50, deduction: 4_150_000 },
    { max: Infinity, rate: 55, deduction: 6_400_000 },
  ],
} as const;

/**
 * 土地建物の概算取得費。譲渡価額に対する割合（%）。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3258.htm
 */
export const ESTIMATED_ACQUISITION_COST_RATE = 5;

/**
 * マイホームを売ったときの特別控除額の上限。
 * https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3302.htm
 */
export const HOME_SALE_DEDUCTION = 30_000_000;

/**
 * 土地建物の譲渡所得に掛ける税率。maxは、課税譲渡所得金額の上限。
 * 短期: https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3211.htm
 * 長期: https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3208.htm
 * 軽減税率: https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3305.htm
 * 軽減税率の住民税: 地方税法附則34条の3 https://laws.e-gov.go.jp/law/325AC0000000226
 */
export const REAL_ESTATE_GAIN_TAX_BRACKETS = {
  /** 短期譲渡所得 */
  short: {
    incomeTax: [{ max: Infinity, rate: 30, deduction: 0 }],
    residentTax: [{ max: Infinity, rate: 9, deduction: 0 }],
  },
  /** 長期譲渡所得 */
  long: {
    incomeTax: [{ max: Infinity, rate: 15, deduction: 0 }],
    residentTax: [{ max: Infinity, rate: 5, deduction: 0 }],
  },
  /** 所有期間が10年を超えるマイホームの軽減税率 */
  reduced: {
    incomeTax: [
      { max: 60_000_000, rate: 10, deduction: 0 },
      { max: Infinity, rate: 15, deduction: 3_000_000 },
    ],
    residentTax: [
      { max: 60_000_000, rate: 4, deduction: 0 },
      { max: Infinity, rate: 5, deduction: 600_000 },
    ],
  },
} as const;

/**
 * 老齢基礎年金の満額（年額）。2026年度の、1956年4月2日以後に生まれた人の金額。
 * https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html
 */
export const BASIC_PENSION_FULL_AMOUNT = 847_300;

/**
 * 保険料を納めた月を8としたときの、免除された月の数え方。2009年4月以後の期間に使う。
 * https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html
 */
export const BASIC_PENSION_EIGHTHS = {
  paid: 8,
  quarterExempt: 7,
  halfExempt: 6,
  threeQuarterExempt: 5,
  fullExempt: 4,
} as const;

/**
 * 繰上げで1か月ごとに減る率（%）。1962年4月2日以後に生まれた人の率。
 * https://www.nenkin.go.jp/service/jukyu/roureinenkin/kuriage-kurisage/20140421-01.html
 */
export const PENSION_EARLY_RATE = 0.4;

/**
 * 繰下げで1か月ごとに増える率（%）。
 * https://www.nenkin.go.jp/service/jukyu/roureinenkin/kuriage-kurisage/20140421-02.html
 */
export const PENSION_DEFERRED_RATE = 0.7;

/**
 * 付加保険料を納めた1か月ごとに増える、付加年金の年額。
 * https://www.nenkin.go.jp/service/kokunen/hokenryo/fukanofu.html
 */
export const ADDITIONAL_PENSION_PER_MONTH = 200;
