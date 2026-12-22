// Màu và kiểu của từng nhân vật.
import type { Profile } from '../core/save.ts';
import type { NpcId } from '../core/types.ts';

export type Look = Pick<Profile, 'gender' | 'outfitId'> | NpcId;

export interface Style {
  girl: boolean;
  skin: string; skinShade: string; hair: string; hairDark: string; hairLight: string; iris: string;
  top: string; topShade: string; trim: string; leg: string; legFar: string; shoe: string; sole: string;
  hat?: string; hatShade?: string; apron?: string;
}
const STYLES: Record<'male' | 'female' | NpcId, Omit<Style, 'girl'>> = {
  male: {
    skin: '#ffdcc2', skinShade: '#f3b998', hair: '#4a3440', hairDark: '#33222e', hairLight: '#7d5a63', iris: '#4b6fa8',
    top: '#35b8a6', topShade: '#22907f', trim: '#f6fffb', leg: '#3c4a73', legFar: '#2b3658', shoe: '#ffffff', sole: '#ff7d5c',
  },
  female: {
    skin: '#ffe0cb', skinShade: '#f5bda2', hair: '#a4573f', hairDark: '#7c3c2e', hairLight: '#dd8f6a', iris: '#7a5bb0',
    top: '#ffc94d', topShade: '#eba42e', trim: '#fffaf0', leg: '#ffe0cb', legFar: '#efb89c', shoe: '#ffffff', sole: '#8f7be8',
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

const GIRLS = new Set<keyof typeof STYLES>(['female', 'food_shop']);
const BUILT = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { ...s, girl: GIRLS.has(k as keyof typeof STYLES) }])) as Record<keyof typeof STYLES, Style>;

/** Bộ 2 và 3 chưa có hình (T15) nên mọi bộ đồ của một giới tính tạm dùng hình bộ 1. */
export const styleOf = (look: Look): Style => BUILT[typeof look === 'string' ? look : look.gender];
