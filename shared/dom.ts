/** 要素を取得する。見つからない場合や型が違う場合は、HTMLの誤りなので例外にする */
export const getElement = <T extends Element>(
  parent: ParentNode,
  selector: string,
  type: new () => T,
): T => {
  const element = parent.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`${selector} が見つからないか、型が違います`);
  }
  return element;
};
