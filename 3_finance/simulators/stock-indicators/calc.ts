import { roundTo } from "../../../shared/round";

/** 金額はすべて円 */
export type StockInput = {
  price: number;
  /** 1株当たり純利益（EPS） */
  earnings: number;
  /** 1株当たり純資産（BPS） */
  netAssets: number;
  /** 1株当たり年間配当金 */
  dividend: number;
};

/** PERとPBRは倍、それ以外は%。いずれも小数点以下第3位を四捨五入する */
export const calcStockIndicators = ({
  price,
  earnings,
  netAssets,
  dividend,
}: StockInput) => ({
  per: roundTo(price / earnings, 2),
  pbr: roundTo(price / netAssets, 2),
  // ROEは「当期純利益 ÷ 自己資本」。分子と分母を株式数で割っても値は変わらない
  roe: roundTo((earnings / netAssets) * 100, 2),
  dividendYield: roundTo((dividend / price) * 100, 2),
  payoutRatio: roundTo((dividend / earnings) * 100, 2),
});
