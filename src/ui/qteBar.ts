import { QTE_MAX_MISTAKES } from '../core/data/limits.ts';
import type { GameView } from '../core/types.ts';
import { DIRS } from './actionBar.ts';
import { h, setAttr, setText } from './dom.ts';
import { type Dir, icon } from './icons.ts';

export type QteData = NonNullable<GameView['qte']>;

const SVG = 'http://www.w3.org/2000/svg';
const WIDTH = 556;
/** Dây võng xuống bấy nhiêu ở giữa; mỗi phím treo đúng độ võng tại chỗ của nó. */
const SAG = 16;
const hang = (li: HTMLElement, i: number, n: number) => {
  const t = (i + 0.5) / n;
  li.style.left = `${t * 100}%`;
  li.style.top = `${Math.round(4 * SAG * t * (1 - t)) + 12}px`;
  return li;
};
const nameOf = (d: Dir) => DIRS.find(([k]) => k === d)![1];

/** Chuỗi phím treo trên dây câu: phao chỉ phím đang chờ, cá ở cuối vạch thời gian. */
export function createQteBar() {
  const line = h('ol', { class: 'qte-line' });
  const rope = document.createElementNS(SVG, 'svg');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', `M0 2 Q ${WIDTH / 2} ${2 + SAG * 2} ${WIDTH} 2`);
  rope.setAttribute('class', 'qte-rope');
  rope.setAttribute('viewBox', `0 0 ${WIDTH} ${SAG + 6}`);
  rope.setAttribute('aria-hidden', 'true');
  rope.append(path);
  const fill = h('i', { class: 'qte-time-fill' }, icon('fish'));
  const time = h('b');
  const hooks = h('span', { class: 'qte-hooks' });
  const left = h('span');
  const warning = h('p', { class: 'qte-warning' }, 'Bạn đang đói/mệt – thao tác lên/xuống bị chậm!');
  const el = h(
    'section',
    { class: 'qte', 'aria-label': 'Kéo cá' },
    h('div', { class: 'qte-rig' }, rope, line),
    h('div', { class: 'qte-time' }, h('span', { class: 'qte-time-track' }, fill), time),
    h('div', { class: 'qte-foot' }, hooks, left),
    warning,
  );
  let shown = '';
  return {
    el,
    render(p: QteData) {
      const id = p.keys.join();
      if (shown !== id) {
        shown = id;
        line.replaceChildren(...p.keys.map((d, i) => hang(h('li', { class: 'qte-key' }, icon(d), h('span', { class: 'sr-only' }, nameOf(d)), icon('float')), i, p.keys.length)));
      }
      [...line.children].forEach((li, i) => {
        setAttr(li as HTMLElement, 'data-state', i < p.index ? 'done' : i === p.index ? 'now' : 'next');
        if (i === p.index) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
      const ratio = Math.max(0, Math.min(1, p.leftMs / p.totalMs));
      fill.style.transform = `translateX(${(ratio - 1) * 100}%)`;
      setAttr(el, 'data-hurry', String(ratio < 0.3));
      setText(time, `${(Math.max(0, p.leftMs) / 1000).toFixed(1).replace('.', ',')} giây`);
      const remain = QTE_MAX_MISTAKES - 1 - p.mistakes;
      if (hooks.childElementCount !== QTE_MAX_MISTAKES) hooks.replaceChildren(...Array.from({ length: QTE_MAX_MISTAKES }, () => icon('hook')));
      [...hooks.children].forEach((c, i) => c.classList.toggle('lost', i < p.mistakes));
      setText(left, remain > 0 ? `Còn ${remain} lần sai` : 'Sai nữa là mất cá');
      warning.hidden = !p.slowed;
    },
  };
}
