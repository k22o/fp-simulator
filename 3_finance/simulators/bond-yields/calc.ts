import { roundTo } from "../../../shared/round";

/** 額面。償還時に受け取る金額でもある */
const FACE_VALUE = 100;

/** 価格はすべて額面100円当たりの円、期間は年 */
export type BondInput = {
  /** 表面利率（%）。額面100円当たりの年間利子（円）と同じ値になる */
  couponRate: number;
  issuePrice: number;
  /** 発行から償還までの期間 */
  term: number;
  purchasePrice: number;
  /** 購入から償還までの期間 */
  remainingYears: number;
  salePrice: number;
  /** 購入から売却までの期間 */
  holdingYears: number;
};

/** 1年当たりの利子と差益が、買った価格の何%に当たるか */
const calcYield = (
  coupon: number,
  buyPrice: number,
  receivedPrice: number,
  years: number,
): number =>
  roundTo(((coupon + (receivedPrice - buyPrice) / years) / buyPrice) * 100, 2);

/** 単利の利回り（%）。小数点以下第3位を四捨五入する */
export const calcBondYields = ({
  couponRate,
  issuePrice,
  term,
  purchasePrice,
  remainingYears,
  salePrice,
  holdingYears,
}: BondInput) => ({
  subscriber: calcYield(couponRate, issuePrice, FACE_VALUE, term),
  maturity: calcYield(couponRate, purchasePrice, FACE_VALUE, remainingYears),
  holding: calcYield(couponRate, purchasePrice, salePrice, holdingYears),
  direct: roundTo((couponRate / purchasePrice) * 100, 2),
});
