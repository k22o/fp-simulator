import { calcQuickTax } from "../../../shared/quickTax";
import {
  GIFT_TAX_BASIC_DEDUCTION,
  GIFT_TAX_BRACKETS,
} from "../../../shared/rate";
import { roundTo } from "../../../shared/round";

export type GiftType = keyof typeof GIFT_TAX_BRACKETS;

/** 1年間にもらった財産の価額（円。1万円単位）から、暦年課税の贈与税を求める */
export const calcGiftTax = (gifts: Record<GiftType, number>) => {
  const total = gifts.general + gifts.special;
  const taxable = Math.max(0, total - GIFT_TAX_BASIC_DEDUCTION);

  /** 全額にその税率を使った税額を求め、その種類の財産が占める割合を掛ける */
  const calcPart = (type: GiftType) => {
    const { rate, deduction, tax } = calcQuickTax(
      GIFT_TAX_BRACKETS[type],
      taxable,
    );
    return {
      rate,
      deduction,
      tax: total === 0 ? 0 : (tax * gifts[type]) / total,
    };
  };
  const general = calcPart("general");
  const special = calcPart("special");

  return {
    total,
    taxable,
    general,
    special,
    // 100円未満は切り捨てる。先にroundToで小数の誤差を落とす
    tax: Math.floor(roundTo(general.tax + special.tax, 3) / 100) * 100,
  };
};
