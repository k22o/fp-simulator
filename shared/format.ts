/** 1219000 → "1,219,000"。小数は、maxDigitsを指定すると必要な桁だけ表示する */
export const formatNumber = (value: number, maxDigits = 0): string =>
  value.toLocaleString("ja-JP", { maximumFractionDigits: maxDigits });

/** (1234.5, 2) → "1,234.50" */
export const formatDecimal = (value: number, digits: number): string =>
  value.toLocaleString("ja-JP", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

/** 1219000 → "1,219,000円" */
export const formatYen = (value: number): string => `${formatNumber(value)}円`;
