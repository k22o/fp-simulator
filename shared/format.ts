const yen = new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 0 });

/** 1219000 → "1,219,000円" */
export const formatYen = (value: number): string => `${yen.format(value)}円`;
