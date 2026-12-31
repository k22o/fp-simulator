import { calcQuickTax } from "../../../shared/quickTax";
import {
  INCOME_TAX_BRACKETS,
  RECONSTRUCTION_TAX_RATE,
} from "../../../shared/rate";
import { roundTo } from "../../../shared/round";

/** 課税所得金額（円）から、所得税と復興特別所得税を求める */
export const calcIncomeTax = (income: number) => {
  /** 1,000円未満を切り捨てた課税所得金額 */
  const taxableIncome = Math.floor(income / 1000) * 1000;
  const {
    rate,
    deduction,
    tax: incomeTax,
  } = calcQuickTax(INCOME_TAX_BRACKETS, taxableIncome);
  // 1円未満は切り捨てる。先にroundToで小数の誤差を落とす
  const reconstructionTax = Math.floor(
    roundTo((incomeTax * RECONSTRUCTION_TAX_RATE) / 100, 3),
  );

  return {
    taxableIncome,
    rate,
    deduction,
    incomeTax,
    reconstructionTax,
    total: incomeTax + reconstructionTax,
  };
};
