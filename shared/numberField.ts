import { getElement } from "./dom";

const getErrorMessage = (input: HTMLInputElement): string => {
  const { validity, min, max, step } = input;
  if (validity.valid) return "";
  if (validity.rangeUnderflow || validity.rangeOverflow) {
    const format = (value: string) => Number(value).toLocaleString("ja-JP");
    return `${format(min)}〜${format(max)}の範囲で入力してください`;
  }
  if (validity.stepMismatch) {
    return step === "1"
      ? "整数で入力してください"
      : `${step}単位で入力してください`;
  }
  return "数値を入力してください";
};

/**
 * 数値の入力欄を読み取り、エラーの表示も更新する。不正な入力ならnullを返す。
 * 入力欄にはmin・max・stepを指定し、エラー表示用の要素のidをaria-describedbyに書く。
 */
const readNumberField = (input: HTMLInputElement): number | null => {
  const message = getErrorMessage(input);
  const error = getElement(
    document,
    `#${input.getAttribute("aria-describedby")}`,
    HTMLElement,
  );
  // 同じ文言を書き直すと読み上げが繰り返されるため、変わったときだけ更新する
  if (error.textContent !== message) error.textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
  return message === "" ? input.valueAsNumber : null;
};

/**
 * フォーム内の複数の入力欄を、idを指定してまとめて読み取る。1つでも不正ならnullを返す。
 */
export const readNumberFields = <Id extends string>(
  form: HTMLFormElement,
  ids: readonly Id[],
): Record<Id, number> | null => {
  // 途中で打ち切ると後ろの欄のエラー表示が更新されないため、必ずすべて読む
  const entries = ids.map(
    (id) =>
      [
        id,
        readNumberField(getElement(form, `#${id}`, HTMLInputElement)),
      ] as const,
  );
  if (entries.some(([, value]) => value === null)) return null;
  return Object.fromEntries(entries) as Record<Id, number>;
};
