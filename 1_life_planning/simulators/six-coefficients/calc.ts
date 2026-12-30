import { roundTo } from "../../../shared/round";

/** @param rate 年利（2%なら0.02） @param years 年数 */
type Compute = (rate: number, years: number) => number;

const futureValue: Compute = (rate, years) => (1 + rate) ** years;

// 年利0%では公式の分母が0になる。このとき合計額は「毎年の額 × 年数」なので年数を返す
const annuityFutureValue: Compute = (rate, years) =>
  rate === 0 ? years : (futureValue(rate, years) - 1) / rate;

const annuityPresentValue: Compute = (rate, years) =>
  annuityFutureValue(rate, years) / futureValue(rate, years);

export type Coefficient = {
  name: string;
  /** 係数を掛ける金額 */
  from: string;
  /** 係数を掛けて求まる金額 */
  to: string;
  compute: Compute;
};

export const COEFFICIENTS: readonly Coefficient[] = [
  {
    name: "終価係数",
    from: "今ある元金",
    to: "将来の元利合計",
    compute: futureValue,
  },
  {
    name: "現価係数",
    from: "将来の目標額",
    to: "今必要な元金",
    compute: (rate, years) => 1 / futureValue(rate, years),
  },
  {
    name: "年金終価係数",
    from: "毎年の積立額",
    to: "将来の積立合計",
    compute: annuityFutureValue,
  },
  {
    name: "減債基金係数",
    from: "将来の目標額",
    to: "毎年の積立額",
    compute: (rate, years) => 1 / annuityFutureValue(rate, years),
  },
  {
    name: "年金現価係数",
    from: "毎年の受取額",
    to: "今必要な元金",
    compute: annuityPresentValue,
  },
  {
    name: "資本回収係数",
    from: "今ある元金",
    to: "毎年の受取額",
    compute: (rate, years) => 1 / annuityPresentValue(rate, years),
  },
];

/** 試験の係数表と同じく、小数点以下3桁に四捨五入する */
export const roundCoefficient = (value: number): number =>
  roundTo(value, 3);

/** 金額に係数を掛け、円未満を四捨五入する */
export const applyCoefficient = (amount: number, value: number): number =>
  roundTo(amount * value, 0);
