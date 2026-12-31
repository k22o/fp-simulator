import { calcQuickTax } from "../../../shared/quickTax";
import { INCOME_TAX_BRACKETS } from "../../../shared/rate";
import { calcReconstructionTax } from "../../../shared/reconstructionTax";

/** 課税所得金額（円）から、所得税と復興特別所得税を求める */
export const calcIncomeTax = (income: number) => {
  /** 1,000円未満を切り捨てた課税所得金額 */
  const taxableIncome = Math.floor(income / 1000) * 1000;
  const {
    rate,
    deduction,
    tax: incomeTax,
  } = calcQuickTax(INCOME_TAX_BRACKETS, taxableIncome);
  const reconstructionTax = calcReconstructionTax(incomeTax);

  return {
    taxableIncome,
    rate,
    deduction,
    incomeTax,
    reconstructionTax,
    total: incomeTax + reconstructionTax,
  };
};
