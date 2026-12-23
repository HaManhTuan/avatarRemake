// Màu và kiểu của từng nhân vật.
import type { Profile } from '../core/save.ts';
import type { PasserbyId } from '../core/data/scenes.ts';
import type { NpcId } from '../core/types.ts';

export type Look = Pick<Profile, 'gender' | 'outfitId'> | NpcId | PasserbyId;

export type Cut = 'hoodie' | 'sailor' | 'overalls' | 'blouse' | 'dress' | 'raincoat';
export interface Style {
  girl: boolean;
  skin: string; skinShade: string; hair: string; hairDark: string; hairLight: string; iris: string;
  top: string; topShade: string; trim: string; leg: string; legFar: string; shoe: string; sole: string;
  /** Kiểu may của thân áo, vẽ trong `character.ts`. NPC không khai thì là áo trơn. */
  cut?: Cut;
  /** Màu trên và dưới của váy. */
  skirt?: readonly [string, string];
  /** Dây buộc tóc. */
  tie?: string;
  hat?: string; hatShade?: string; apron?: string;
}
/** Da, tóc và mắt giữ nguyên khi đổi đồ, để vẫn nhận ra một người. */
const BODY = {
  male: { skin: '#ffdcc2', skinShade: '#f3b998', hair: '#4a3440', hairDark: '#33222e', hairLight: '#7d5a63', iris: '#4b6fa8' },
  female: { skin: '#ffe0cb', skinShade: '#f5bda2', hair: '#a4573f', hairDark: '#7c3c2e', hairLight: '#dd8f6a', iris: '#7a5bb0' },
};
type StyleId = NpcId | PasserbyId | `${Profile['gender']}${1 | 2 | 3}`;
const STYLES: Record<StyleId, Omit<Style, 'girl'>> = {
  // áo hoodie xanh ngọc, quần sẫm
  male1: { ...BODY.male, cut: 'hoodie', top: '#35b8a6', topShade: '#22907f', trim: '#f6fffb', leg: '#3c4a73', legFar: '#2b3658', shoe: '#ffffff', sole: '#ff7d5c' },
  // áo thủy thủ sọc, khăn đỏ, quần kaki
  male2: { ...BODY.male, cut: 'sailor', top: '#f7fbff', topShade: '#cfd9ea', trim: '#e2503f', leg: '#c9a26b', legFar: '#a5814d', shoe: '#2f4a86', sole: '#ffffff' },
  // áo thun vàng, quần yếm bò
  male3: { ...BODY.male, cut: 'overalls', top: '#ffbd3d', topShade: '#e2951a', trim: '#ffefc4', leg: '#4b78c4', legFar: '#355a9c', shoe: '#e2503f', sole: '#ffffff' },
  // áo vàng nơ trắng, váy xếp xanh
  female1: { ...BODY.female, cut: 'blouse', top: '#ffc94d', topShade: '#eba42e', trim: '#fffaf0', leg: '#ffe0cb', legFar: '#efb89c', shoe: '#ffffff', sole: '#8f7be8' },
  // váy liền đỏ hồng chấm bi, cổ trắng
  female2: { ...BODY.female, cut: 'dress', top: '#f4657f', topShade: '#cf4763', trim: '#ffffff', leg: '#ffe0cb', legFar: '#efb89c', shoe: '#d93f4f', sole: '#ffffff', skirt: ['#f4657f', '#dd4c68'], tie: '#ffd34d' },
  // áo mưa xanh cài khuy, quần tất tím than, ủng vàng
  female3: { ...BODY.female, cut: 'raincoat', top: '#4cc3d9', topShade: '#2f9ab0', trim: '#ffffff', leg: '#4a4f86', legFar: '#383c6b', shoe: '#ffd34d', sole: '#d99a1c', skirt: ['#4cc3d9', '#33a3ba'], tie: '#4cc3d9' },
  // người qua đường: màu khác hẳn 6 bộ đồ của người chơi
  waiting: {
    skin: '#ffdcc2', skinShade: '#f0b795', hair: '#5a3d6b', hairDark: '#3f2a4d', hairLight: '#8d6aa3', iris: '#3f7a6a',
    cut: 'dress', top: '#9b8be0', topShade: '#7867c4', trim: '#ffffff', leg: '#ffdcc2', legFar: '#ecb594', shoe: '#5b4aa0', sole: '#ffffff', skirt: ['#9b8be0', '#8271cd'], tie: '#ffffff',
  },
  strolling: {
    skin: '#f3c39c', skinShade: '#d99c74', hair: '#8a5a34', hairDark: '#653f22', hairLight: '#b98552', iris: '#4a6b3a',
    cut: 'hoodie', top: '#f08a4b', topShade: '#cf6a2e', trim: '#fff3df', leg: '#5c6470', legFar: '#454c57', shoe: '#ffffff', sole: '#3a4252',
  },
  rod_shop: {
    skin: '#f6cba6', skinShade: '#dfa67e', hair: '#d9dde6', hairDark: '#aab1c2', hairLight: '#ffffff', iris: '#5b6b52',
    top: '#5f8fb8', topShade: '#43709a', trim: '#eef4f8', leg: '#6d6a5a', legFar: '#535044', shoe: '#7a5a48', sole: '#4a362c', hat: '#e9c46a', hatShade: '#c99a3c', apron: '#e2703a',
  },
  food_shop: {
    skin: '#ffdcc2', skinShade: '#f3b998', hair: '#3a2c3c', hairDark: '#281e2a', hairLight: '#6d5470', iris: '#8a5a3c',
    top: '#ff8fae', topShade: '#e36a8e', trim: '#ffffff', leg: '#ffdcc2', legFar: '#ecb594', shoe: '#ffffff', sole: '#ff8c6b', hat: '#ffffff', hatShade: '#e6dfe6', apron: '#ffffff',
  },
  fish_shop: {
    skin: '#f3c39c', skinShade: '#d99c74', hair: '#3b2a26', hairDark: '#281b18', hairLight: '#6b4b41', iris: '#4a4036',
    top: '#ffffff', topShade: '#cfd7e4', trim: '#e9eef6', leg: '#3f5a8a', legFar: '#2e446c', shoe: '#3a4252', sole: '#232936', hat: '#2f9e8f', hatShade: '#207a6e', apron: '#3f78c9',
  },
};

const GIRLS: readonly StyleId[] = ['food_shop', 'waiting', 'female1', 'female2', 'female3'];
const BUILT = Object.fromEntries((Object.keys(STYLES) as StyleId[]).map((id) => [id, { ...STYLES[id], girl: GIRLS.includes(id) }])) as Record<StyleId, Style>;

/** Bản lưu và lệnh đổi đồ đã kiểm `outfitId`, nên chỗ này chắc chắn có trong bảng. */
export const styleOf = (look: Look): Style => BUILT[typeof look === 'string' ? look : (look.outfitId as StyleId)];
