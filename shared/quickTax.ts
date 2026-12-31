export type TaxBracket = {
  /** 区分の上限。その金額を含む。最後の区分はInfinityにする */
  max: number;
  /** 税率（%） */
  rate: number;
  deduction: number;
};

/** 速算表を使い、「金額 × 税率 − 控除額」で税額を求める */
export const calcQuickTax = (
  brackets: readonly TaxBracket[],
  amount: number,
) => {
  // 最後の区分は上限がないため、必ず見つかる
  const { rate, deduction } = brackets.find(({ max }) => amount <= max)!;
  return { rate, deduction, tax: (amount * rate) / 100 - deduction };
};
