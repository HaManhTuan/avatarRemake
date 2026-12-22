import { toCanvas } from '../art/canvas.ts';
import { flipRows, fromRows, type Palette } from '../art/pixelArt.ts';

const C: Palette = {
  K: '#10303d', W: '#ffffff', w: '#cfe6e4', Y: '#ffd34d', y: '#d99a1c', R: '#e2473f', r: '#a92a2a',
  B: '#d39a5c', b: '#8a5630', G: '#66c05a', g: '#2f7d3a', P: '#ff9f9a', L: '#4cc0e0', l: '#1c7293', S: '#c5ccd4', s: '#7f8c99',
};

const LEFT = ['....KK....', '...KWK....', '..KWWKKKKK', '.KWWWWWWWK', 'KWWWWWWWWK', 'KWWWWWWWWK', '.KWWWWWWWK', '..KWWKKKKK', '...KWK....', '....KK....'];
const turn = (rows: string[]) => [...rows[0]!].map((_, x) => rows.map((r) => r[x]).join(''));
const UP = turn(LEFT);

const ROWS = {
  coin: ['..KKKKKK..', '.KYYYYYYK.', 'KYWYYYYYyK', 'KYWYyyYYyK', 'KYYyYYYYyK', 'KYYyYYYYyK', 'KYYYyyYYyK', 'KYYYYYYyyK', '.KyyyyyyK.', '..KKKKKK..'],
  stamina: ['....KKKKK.', '...KYYYYK.', '..KYYYyK..', '.KYYYyKKK.', '.KYYYYYYyK', '.KKKYYYyK.', '...KYYyK..', '..KYYyK...', '..KYyK....', '..KKK.....'],
  hunger: ['...KKKK...', '..KWWWWK..', '.KWWwWWWK.', '.KWwWWwWK.', 'KKKKKKKKKK', 'KRRRRRRRrK', 'KRYRYRYrrK', '.KRRRRrrK.', '..KrrrrK..', '...KKKK...'],
  rod: ['.......KKK', '......KBBK', '.....KBBKK', '....KBBK.K', '.KKKBBK..K', 'KSSKBK..KK', 'KSsKK..KRK', 'KKKbK..KWK', 'KbbK....K.', 'KKK.......'],
  bait: ['..........', '..KKK.....', '.KPPPK....', 'KPKKPPK...', 'KPK.KPPK..', '.K...KPPK.', '..KK..KPK.', '.KPPKKPPK.', '..KPPPPK..', '...KKKK...'],
  basket: ['..KKKKKK..', '.KB....BK.', 'KB......BK', 'KKKKKKKKKK', 'KBbBbBbBbK', 'KbBbBbBbBK', 'KBbBbBbBbK', '.KBbBbBbK.', '.KbBbBbBK.', '..KKKKKK..'],
  bag: ['...KKKK...', '..KB..BK..', '.KKKKKKKK.', 'KRRRRRRRrK', 'KRKKKKKKrK', 'KRKYYYYKrK', 'KRRKKKKRrK', 'KRRRRRRrrK', 'KrrrrrrrrK', '.KKKKKKKK.'],
  quest: ['.KKKKKKK..', 'KWWWWWWWK.', 'KWKKKKKWK.', 'KWWWWWWWK.', 'KWKKKKWWK.', 'KWWWWWgWgK', 'KWKKWWgggK', 'KWWWWWWgWK', 'KwwwwwwwK.', '.KKKKKKK..'],
  hat: ['....KK....', '...KYYK...', '..KYYYyK..', '..KYYyyK..', '.KYYYYyyK.', 'KYYYYYYyyK', 'KKKKKKKKKK', '.KPPPPPPK.', '.KPKPPKPK.', '..KKKKKK..'],
  food: ['..W..W....', '.W..W..W..', '..W..W....', 'KKKKKKKKKK', 'KRRRRRRRrK', 'KWWWWWWWwK', '.KRRRRRrK.', '..KrrrrK..', '..KKKKKK..', '..........'],
  sell: ['....KK....', '.KKKYYKKK.', 'KGKKKKKKGK', 'K.K....K.K', 'KKKK..KKKK', 'KLLK..KYYK', '.KK.KK.KK.', '....KK....', '..KKKKKK..', '.KSSSSSSK.'],
  sound: ['....KK....', '...KWK..K.', 'KKKWWK.K.K', 'KWWWWKK.K.', 'KWWWWK.K.K', 'KWWWWK.K.K', 'KWWWWKK.K.', 'KKKWWK.K.K', '...KWK..K.', '....KK....'],
  mute: ['....KK....', '...KWK....', 'KKKWWK....', 'KWWWWKR..R', 'KWWWWK.RR.', 'KWWWWK.RR.', 'KWWWWKR..R', 'KKKWWK....', '...KWK....', '....KK....'],
  more: ['..........', '..........', 'KKKKKKKKKK', 'KWWWWWWWWK', 'KKKKKKKKKK', '..........', 'KKKKKKKKKK', 'KWWWWWWWWK', 'KKKKKKKKKK', '..........'],
  fish: ['.....KK.......', '...KKYYKKK..KK', '.KKYYYYYYYKKYK', 'KYKYYYYYYYYYyK', 'KYYYYYYYYYYYyK', 'KWYYYYYyyyyKyK', '.KKWWWyyyKK.KK', '...KKKKKK.....'],
  hook: ['....KKK.', '....KSK.', '....KSK.', '....KSK.', 'KK..KSK.', 'KSK.KSK.', 'KSSKSSK.', '.KSSSK..', '..KKK...'],
  float: ['...KK...', '...KK...', '..KRRK..', '.KRRRrK.', 'KRWRRRrK', 'KKKKKKKK', 'KWWWWWwK', '.KWWWwK.', '..KwwK..', '...KK...'],
  left: LEFT,
  right: flipRows(LEFT),
  up: UP,
  down: [...UP].reverse(),
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ROWS;
export type Dir = 'left' | 'up' | 'down' | 'right';

/** Biểu tượng điểm ảnh, phóng 2 lần cho cùng cỡ điểm với cảnh. Chỉ để trang trí: tên nằm ở chữ bên cạnh. */
export function icon(name: IconName, scale = 2): HTMLCanvasElement {
  const c = toCanvas(fromRows(ROWS[name], C));
  c.className = 'icon';
  c.style.width = `${c.width * scale}px`;
  c.setAttribute('aria-hidden', 'true');
  return c;
}
