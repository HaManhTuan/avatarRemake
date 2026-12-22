type Child = Node | string | null | undefined | false;

/** Tạo phần tử. Chữ luôn đi qua text node, không bao giờ qua innerHTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | ((e: Event) => void)> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') el.addEventListener(k, v);
    else if (typeof v === 'boolean') el.toggleAttribute(k, v);
    else el.setAttribute(k, String(v));
  }
  el.append(...children.filter((c): c is Node | string => !!c));
  return el;
}

/** Chỉ đụng tới DOM khi giá trị thật sự đổi. */
export function setText(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}
export function setAttr(el: HTMLElement, name: string, value: string | number): void {
  if (el.getAttribute(name) !== String(value)) el.setAttribute(name, String(value));
}

const VN = new Intl.NumberFormat('vi-VN');
export const num = (n: number) => VN.format(n);
export const xu = (n: number) => `${num(n)} Xu`;
