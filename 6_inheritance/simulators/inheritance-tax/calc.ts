import { calcQuickTax } from "../../../shared/quickTax";
import {
  INHERITANCE_TAX_BASIC_DEDUCTION,
  INHERITANCE_TAX_BRACKETS,
} from "../../../shared/rate";

/** 配偶者以外の相続人。noneは配偶者だけが相続人の場合 */
export type HeirType = "child" | "parent" | "sibling" | "none";

export type InheritanceInput = {
  /** 課税価格の合計額（円） */
  estate: number;
  hasSpouse: boolean;
  heirType: HeirType;
  /** 配偶者以外の相続人の人数。heirTypeがnoneなら0 */
  heirCount: number;
};

type Fraction = { numerator: number; denominator: number };

/** 配偶者がいるときの法定相続分。othersは、配偶者以外の全員の分 */
const SHARES: Record<
  Exclude<HeirType, "none">,
  { spouse: Fraction; others: Fraction }
> = {
  child: {
    spouse: { numerator: 1, denominator: 2 },
    others: { numerator: 1, denominator: 2 },
  },
  parent: {
    spouse: { numerator: 2, denominator: 3 },
    others: { numerator: 1, denominator: 3 },
  },
  sibling: {
    spouse: { numerator: 3, denominator: 4 },
    others: { numerator: 1, denominator: 4 },
  },
};

const WHOLE: Fraction = { numerator: 1, denominator: 1 };

/** 相続人を「配偶者」と「それ以外」に分け、1人当たりの法定相続分を求める */
const listHeirs = ({ hasSpouse, heirType, heirCount }: InheritanceInput) => {
  if (heirType === "none") {
    return [{ type: "spouse" as const, count: 1, share: WHOLE }];
  }
  const { spouse, others } = SHARES[heirType];
  const { numerator, denominator } = hasSpouse ? others : WHOLE;
  return [
    ...(hasSpouse
      ? [{ type: "spouse" as const, count: 1, share: spouse }]
      : []),
    {
      type: heirType,
      count: heirCount,
      share: { numerator, denominator: denominator * heirCount },
    },
  ];
};

/** 相続税の総額を求める。金額はすべて円 */
export const calcInheritanceTax = (input: InheritanceInput) => {
  const heirs = listHeirs(input);
  const heirCount = heirs.reduce((sum, { count }) => sum + count, 0);
  const { base, perHeir } = INHERITANCE_TAX_BASIC_DEDUCTION;
  const basicDeduction = base + perHeir * heirCount;
  const taxableEstate = Math.max(0, input.estate - basicDeduction);

  /** 金額と税額は、1人当たり */
  const rows = heirs.map((heir) => {
    const { numerator, denominator } = heir.share;
    // 1,000円未満は切り捨てる
    const amount =
      Math.floor((taxableEstate * numerator) / (denominator * 1000)) * 1000;
    return {
      ...heir,
      amount,
      ...calcQuickTax(INHERITANCE_TAX_BRACKETS, amount),
    };
  });
  const taxSum = rows.reduce((sum, { tax, count }) => sum + tax * count, 0);

  return {
    heirCount,
    basicDeduction,
    taxableEstate,
    rows,
    // 100円未満は切り捨てる
    totalTax: Math.floor(taxSum / 100) * 100,
  };
};
