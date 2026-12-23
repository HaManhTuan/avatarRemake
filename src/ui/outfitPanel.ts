import { type Gender, outfitsOf, type Profile } from '../core/save.ts';
import { h } from './dom.ts';
import { panel } from './panel.ts';

export type LookChoice = Pick<Profile, 'gender' | 'outfitId'>;
export type DrawLook = (canvas: HTMLCanvasElement, look: LookChoice) => void;
export const GENDERS: Record<Gender, string> = { male: 'Nam', female: 'Nữ' };

export interface OutfitProps {
  look: LookChoice;
  drawLook: DrawLook;
  onPick: (look: LookChoice) => void;
  onClose: () => void;
}

/** Đổi giới tính và bộ đồ (SCR11), miễn phí. Bấm là đổi ngay. */
export function outfitPanel({ look, drawLook, onPick, onClose }: OutfitProps): HTMLElement {
  const at = outfitsOf(look.gender).indexOf(look.outfitId);
  const choice = (key: string, picked: boolean, to: LookChoice, ...label: (Node | string)[]) =>
    h('button', { type: 'button', class: 'pick', 'aria-pressed': String(picked), 'data-key': key, 'data-focus': picked && key.startsWith('outfit'), click: () => onPick(to) }, ...label);
  const draw = (to: LookChoice, width: number, height: number, attrs: Record<string, string>) => {
    const canvas = h('canvas', { width, height, ...attrs });
    drawLook(canvas, to);
    return canvas;
  };
  return panel(
    { title: 'Đổi bộ đồ', icon: 'shirt', onClose, footer: ['Đổi lúc nào cũng được, không tốn Xu.'] },
    h(
      'div',
      { class: 'outfit' },
      draw(look, 150, 190, { class: 'look', role: 'img', 'aria-label': `${GENDERS[look.gender]}, bộ đồ ${at + 1}` }),
      h(
        'div',
        {},
        h('div', { class: 'picks', role: 'group', 'aria-label': 'Giới tính' }, ...(Object.keys(GENDERS) as Gender[]).map((g) => choice(`gender ${g}`, g === look.gender, { gender: g, outfitId: outfitsOf(g)[at]! }, GENDERS[g]))),
        h(
          'div',
          { class: 'picks', role: 'group', 'aria-label': 'Bộ đồ' },
          ...outfitsOf(look.gender).map((outfitId, i) => choice(`outfit ${i}`, i === at, { gender: look.gender, outfitId }, draw({ gender: look.gender, outfitId }, 64, 96, { 'aria-hidden': 'true' }), `Bộ ${i + 1}`)),
        ),
      ),
    ),
  );
}
