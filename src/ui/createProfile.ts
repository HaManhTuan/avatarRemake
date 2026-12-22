import { type Gender, outfitsOf } from '../core/save.ts';
import type { Allowed, Command } from '../core/types.ts';
import { h, setAttr, setText } from './dom.ts';

type Create = Extract<Command, { type: 'createProfile' }>;

const ERRORS: Partial<Record<string, string>> = {
  name_length: 'Tên cần từ 2 đến 12 ký tự.',
  name_chars: 'Tên chỉ gồm chữ, số, dấu cách và gạch dưới.',
};

export interface CreateProfileProps {
  /** Vẽ nhân vật vào khung xem trước. */
  drawLook: (canvas: HTMLCanvasElement, look: { gender: Gender; outfitId: string }) => void;
  onCreate: (command: Create) => Allowed;
}

/** Màn tạo nhân vật (SCR1). */
export function createProfileForm(p: CreateProfileProps): HTMLElement {
  let gender: Gender = 'male';
  let outfit = 0;

  const error = h('p', { id: 'name-error', class: 'field-error', role: 'alert' });
  const name = h('input', {
    id: 'name', type: 'text', autocomplete: 'off', spellcheck: 'false', 'data-focus': true, 'aria-describedby': 'name-error', 'aria-invalid': 'false',
    input: () => fail(''),
  });
  const preview = h('canvas', { class: 'look', width: 192, height: 240, role: 'img' });
  const thumbs = outfitsOf(gender).map(() => h('canvas', { width: 64, height: 96, 'aria-hidden': 'true' }));

  function fail(message: string) {
    setText(error, message);
    setAttr(name, 'aria-invalid', String(!!message));
  }
  function redraw() {
    const ids = outfitsOf(gender);
    thumbs.forEach((c, i) => p.drawLook(c, { gender, outfitId: ids[i]! }));
    p.drawLook(preview, { gender, outfitId: ids[outfit]! });
    preview.setAttribute('aria-label', `${gender === 'male' ? 'Nam' : 'Nữ'}, bộ đồ ${outfit + 1}`);
  }
  const choice = (group: string, checked: boolean, onPick: () => void, ...label: (Node | string)[]) =>
    h('label', { class: 'choice' }, h('input', { type: 'radio', name: group, checked, change: () => (onPick(), redraw()) }), h('span', {}, ...label));

  const form = h(
    'form',
    {
      class: 'panel create', role: 'dialog', 'aria-label': 'Tạo nhân vật', novalidate: true,
      submit: (e) => {
        e.preventDefault();
        const result = p.onCreate({ type: 'createProfile', name: name.value, gender, outfitId: outfitsOf(gender)[outfit]! });
        if (result.ok) return;
        fail(ERRORS[result.reason]!);
        name.focus();
      },
    },
    h('header', { class: 'panel-title' }, h('h2', {}, 'Tạo nhân vật')),
    h(
      'div',
      { class: 'create-body' },
      preview,
      h(
        'div',
        { class: 'create-fields' },
        h('label', { for: 'name' }, 'Tên nhân vật'),
        name,
        error,
        h('fieldset', {}, h('legend', {}, 'Giới tính'), choice('gender', true, () => (gender = 'male'), 'Nam'), choice('gender', false, () => (gender = 'female'), 'Nữ')),
        h('fieldset', {}, h('legend', {}, 'Bộ đồ'), ...thumbs.map((c, i) => choice('outfit', i === 0, () => (outfit = i), c, `Bộ ${i + 1}`))),
        h('button', { type: 'submit', class: 'primary create-go' }, 'Bắt đầu'),
      ),
    ),
  );
  redraw();
  return form;
}
