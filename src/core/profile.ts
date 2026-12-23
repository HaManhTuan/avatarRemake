import { type Carry, clone, createSave, nameProblem, outfitsOf, type Profile, type Save } from './save.ts';
import type { Allowed } from './types.ts';

/** Bỏ dấu cách hai đầu và gộp dấu tiếng Việt gõ rời, để tên luôn được đếm và lưu một kiểu. */
const cleanName = (name: string): string => name.normalize('NFC').trim();

export function checkName(name: string): Allowed {
  const reason = nameProblem(cleanName(name));
  return reason ? { ok: false, reason } : { ok: true };
}

/** Bộ đồ có thuộc giới tính đó không. */
export const wears = ({ gender, outfitId }: Pick<Profile, 'gender' | 'outfitId'>): boolean => outfitsOf(gender).includes(outfitId);

/** Bản lưu của nhân vật mới, gộp phần giữ lại nếu vừa chơi lại từ đầu. Hướng dẫn luôn hiện lại (UC1). */
export function newSave(profile: Profile, carry: Carry | null): Save {
  if (!wears(profile)) throw new Error(`Bộ đồ ${profile.outfitId} không thuộc giới tính ${profile.gender}`);
  const save = { ...createSave({ ...profile, name: cleanName(profile.name) }), ...(carry && clone(carry)) };
  return { ...save, settings: { ...save.settings, guideSeen: false } };
}
