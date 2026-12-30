import { roundTo } from "../../../shared/round";

/** 金額（万円）と、1年ごとの変動率（2%なら0.02） */
export type Item = { amount: number; rate: number };

export type CashFlowInput = {
  income: Item;
  livingCost: Item;
  otherCost: Item;
  /** 基準年の年末の残高と運用利率 */
  balance: Item;
};

export type CashFlowYear = {
  income: number;
  livingCost: number;
  otherCost: number;
  totalCost: number;
  /** 年間収支 */
  net: number;
  /** 年末の金融資産残高 */
  balance: number;
};

/** 万円未満を四捨五入する */
const roundAmount = (value: number): number => roundTo(value, 0);

/** 基準年の金額から、指定した年数が経ったときの金額を求める */
export const projectAmount = ({ amount, rate }: Item, years: number): number =>
  roundAmount(amount * (1 + rate) ** years);

/** 前年末の残高を1年運用し、その年の年間収支を加える */
export const nextBalance = (
  previousBalance: number,
  rate: number,
  net: number,
): number => roundAmount(previousBalance * (1 + rate) + net);

/** 基準年から指定した年数後までの表を作る。先頭の要素が基準年 */
export const buildCashFlow = (
  input: CashFlowInput,
  years: number,
): CashFlowYear[] => {
  const table: CashFlowYear[] = [];
  let balance = input.balance.amount;
  for (let year = 0; year <= years; year++) {
    const income = projectAmount(input.income, year);
    const livingCost = projectAmount(input.livingCost, year);
    const otherCost = projectAmount(input.otherCost, year);
    const totalCost = livingCost + otherCost;
    const net = income - totalCost;
    // 基準年の残高は入力値をそのまま使う
    if (year > 0) balance = nextBalance(balance, input.balance.rate, net);
    table.push({ income, livingCost, otherCost, totalCost, net, balance });
  }
  return table;
};
