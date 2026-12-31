import {
  ADDITIONAL_PENSION_PER_MONTH,
  BASIC_PENSION_EIGHTHS,
  BASIC_PENSION_FULL_AMOUNT,
  PENSION_DEFERRED_RATE,
  PENSION_EARLY_RATE,
} from "../../../shared/rate";
import { roundTo } from "../../../shared/round";

/** 満額になる月数（20歳から60歳になるまでの40年） */
export const FULL_MONTHS = 480;

/** 受け取るために必要な月数（10年） */
export const REQUIRED_MONTHS = 120;

/** 本来の受給開始年齢（65歳）を月数で表したもの */
export const STANDARD_START = 65 * 12;

export type ContributionType = keyof typeof BASIC_PENSION_EIGHTHS;

export type PensionInput = {
  /** 納付と免除の月数 */
  months: Record<ContributionType, number>;
  /** 納付猶予と学生納付特例の月数。受給資格期間には数えるが、年金額は増えない */
  postponedMonths: number;
  /** 付加保険料を納めた月数 */
  additionalMonths: number;
  /** 受け取り始める年齢（月数）。60歳〜65歳か、66歳〜75歳 */
  startMonth: number;
};

const CONTRIBUTION_TYPES = Object.keys(
  BASIC_PENSION_EIGHTHS,
) as ContributionType[];

/** 受給資格期間（月数） */
export const calcQualifyingMonths = ({
  months,
  postponedMonths,
}: Pick<PensionInput, "months" | "postponedMonths">): number =>
  CONTRIBUTION_TYPES.reduce((sum, type) => sum + months[type], postponedMonths);

/** 繰上げ・繰下げによる増減率（%）。繰上げならマイナスになる */
const calcAdjustmentRate = (startMonth: number): number => {
  const difference = startMonth - STANDARD_START;
  return roundTo(
    difference * (difference < 0 ? PENSION_EARLY_RATE : PENSION_DEFERRED_RATE),
    1,
  );
};

/** 老齢基礎年金の年額を求める。1円未満は四捨五入する */
export const calcBasicPension = (input: PensionInput) => {
  /** 年金額の計算に使う月数。免除された月は、割合に応じて減らして数える */
  const countedMonths =
    CONTRIBUTION_TYPES.reduce(
      (sum, type) => sum + input.months[type] * BASIC_PENSION_EIGHTHS[type],
      0,
    ) / 8;
  const adjustmentRate = calcAdjustmentRate(input.startMonth);
  const adjust = (amount: number) =>
    roundTo((amount * (100 + adjustmentRate)) / 100, 0);

  const standardAmount = roundTo(
    (BASIC_PENSION_FULL_AMOUNT * countedMonths) / FULL_MONTHS,
    0,
  );
  const basicPension = adjust(standardAmount);
  const additionalPension = adjust(
    ADDITIONAL_PENSION_PER_MONTH * input.additionalMonths,
  );

  return {
    countedMonths,
    standardAmount,
    adjustmentRate,
    basicPension,
    additionalPension,
    total: basicPension + additionalPension,
  };
};
