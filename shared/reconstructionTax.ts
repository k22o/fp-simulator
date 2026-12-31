import { RECONSTRUCTION_TAX_RATE } from "./rate";
import { roundTo } from "./round";

/** 所得税額（円）から、復興特別所得税を求める。1円未満は切り捨てる */
export const calcReconstructionTax = (incomeTax: number): number =>
  // 先にroundToで小数の誤差を落とす
  Math.floor(roundTo((incomeTax * RECONSTRUCTION_TAX_RATE) / 100, 3));
