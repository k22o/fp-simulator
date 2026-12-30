const integer = new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 0 });

/** 1219000 → "1,219,000" */
export const formatNumber = (value: number): string => integer.format(value);

/** (1234.5, 2) → "1,234.50" */
export const formatDecimal = (value: number, digits: number): string =>
  value.toLocaleString("ja-JP", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

/** 1219000 → "1,219,000円" */
export const formatYen = (value: number): string => `${formatNumber(value)}円`;
