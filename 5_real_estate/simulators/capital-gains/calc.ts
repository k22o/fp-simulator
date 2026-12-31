import { calcQuickTax } from "../../../shared/quickTax";
import {
  ESTIMATED_ACQUISITION_COST_RATE,
  HOME_SALE_DEDUCTION,
  REAL_ESTATE_GAIN_TAX_BRACKETS,
} from "../../../shared/rate";
import { calcReconstructionTax } from "../../../shared/reconstructionTax";

/** 売った年の1月1日時点の所有期間。upTo5は5年以下、upTo10は5年超10年以下、over10は10年超 */
export type OwnershipPeriod = "upTo5" | "upTo10" | "over10";

/** 金額は円 */
export type SaleInput = {
  /** 譲渡価額 */
  price: number;
  /** 取得費。分からない場合は0 */
  acquisitionCost: number;
  /** 譲渡費用 */
  sellingCost: number;
  period: OwnershipPeriod;
  /** マイホームの特例（特別控除と軽減税率）を使うか */
  isHome: boolean;
};

const getTaxType = ({
  period,
  isHome,
}: SaleInput): keyof typeof REAL_ESTATE_GAIN_TAX_BRACKETS => {
  if (period === "upTo5") return "short";
  return period === "over10" && isHome ? "reduced" : "long";
};

/** 土地建物を売ったときの譲渡所得と税額を求める */
export const calcCapitalGainsTax = (sale: SaleInput) => {
  const estimatedCost = (sale.price * ESTIMATED_ACQUISITION_COST_RATE) / 100;
  const acquisitionCost = Math.max(sale.acquisitionCost, estimatedCost);
  /** 譲渡所得。赤字ならマイナスになる */
  const gain = sale.price - (acquisitionCost + sale.sellingCost);
  const specialDeduction = sale.isHome
    ? Math.min(Math.max(gain, 0), HOME_SALE_DEDUCTION)
    : 0;
  /** 1,000円未満を切り捨てた課税譲渡所得金額 */
  const taxableGain =
    Math.floor(Math.max(gain - specialDeduction, 0) / 1000) * 1000;

  const taxType = getTaxType(sale);
  const brackets = REAL_ESTATE_GAIN_TAX_BRACKETS[taxType];
  const incomeTax = calcQuickTax(brackets.incomeTax, taxableGain);
  const residentTax = calcQuickTax(brackets.residentTax, taxableGain);
  const reconstructionTax = calcReconstructionTax(incomeTax.tax);

  return {
    acquisitionCost,
    isEstimatedCost: estimatedCost > sale.acquisitionCost,
    gain,
    specialDeduction,
    taxableGain,
    taxType,
    incomeTax,
    reconstructionTax,
    residentTax,
    total: incomeTax.tax + reconstructionTax + residentTax.tax,
  };
};
