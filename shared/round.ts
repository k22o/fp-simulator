/**
 * 小数点以下を、指定した桁数に四捨五入する。
 * - 負の数は、符号を除いた大きさで四捨五入する（-60.5 → -61）。
 * - 252.5が252.49999…になるような小数の誤差で切り捨てられないよう、先に誤差を落とす。
 */
export const roundTo = (value: number, digits: number): number => {
  const scale = 10 ** digits;
  const magnitude = Math.round(Number((Math.abs(value) * scale).toFixed(6)));
  // 結果が0のときは、-0にしない
  return (value < 0 && magnitude > 0 ? -magnitude : magnitude) / scale;
};
