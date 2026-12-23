// TC-T12.8: mỗi lệnh trong hợp đồng phải ghi rõ có đổi tiến độ hay không, và đổi thì luôn yêu cầu lưu.
import { expect, test } from 'vitest';
import type { Game } from '../../src/core/game.ts';
import type { Save, SceneId } from '../../src/core/save.ts';
import type { Command, TargetId } from '../../src/core/types.ts';
import { startGame } from '../support/game.ts';
import { turnGame } from '../support/turn.ts';

type Of<T extends Command['type']> = Command & { type: T };
/** `changes`: lệnh có đổi bản lưu không. `ready` đưa game tới lúc lệnh được nhận. */
interface Case<T extends Command['type']> {
  changes: boolean;
  command: Of<T>;
  ready: () => Game;
  savedBySession?: boolean;
}
const rich = (s: Save) => {
  s.currency.xu = 9000;
  s.stats = { stamina: 50, hunger: 50 };
  s.equipment.rods = { bamboo_old: 10, bamboo_pro: 5 };
  s.foodBag = ['bread'];
  s.basket = [{ speciesId: 'ca_ro', weight: 0.85, value: 42 }];
};
const at = (target: TargetId | null, scene: SceneId = 'lake_eco', change: (s: Save) => void = () => {}) => () => {
  const { game, walk } = startGame({ scene, change: (s) => (rich(s), change(s)) });
  if (target) walk(target);
  return game;
};
const turn = (step: 'bite' | 'hook' | 'last' | 'spot') => () => {
  const t = turnGame(rich);
  if (step === 'bite') t.bite();
  if (step === 'hook' || step === 'last') t.hook();
  if (step === 'last') for (let i = t.qte().keys.length; i > 1; i--) t.press('up');
  return t.game;
};
const anywhere = at(null, 'village');

const CASES: { [T in Command['type']]: Case<T> } = {
  createProfile: { changes: true, command: { type: 'createProfile', name: 'Bờm', gender: 'male', outfitId: 'male1' }, ready: () => startGame({ start: { kind: 'empty', carry: null } }).game },
  setLook: { changes: true, command: { type: 'setLook', gender: 'female', outfitId: 'female2' }, ready: anywhere },
  walkTo: { changes: false, command: { type: 'walkTo', to: 'bus_stop' }, ready: anywhere },
  openPanel: { changes: false, command: { type: 'openPanel', panel: 'inventory' }, ready: anywhere },
  closePanel: { changes: false, command: { type: 'closePanel' }, ready: at('rod_shop') },
  enterLake: { changes: true, command: { type: 'enterLake', lakeId: 'lake_deep', pay: 'once' }, ready: at('bus_stop', 'village') },
  leaveLake: { changes: true, command: { type: 'leaveLake' }, ready: at('bus_stop', 'lake_deep') },
  cast: { changes: true, command: { type: 'cast' }, ready: turn('spot') },
  hook: { changes: false, command: { type: 'hook' }, ready: turn('bite') },
  qteKey: { changes: true, command: { type: 'qteKey', key: 'up' }, ready: turn('last') },
  buyRod: { changes: true, command: { type: 'buyRod', rodId: 'iron_rod' }, ready: at('rod_shop') },
  equipRod: { changes: true, command: { type: 'equipRod', rodId: 'bamboo_pro' }, ready: anywhere },
  repairRod: { changes: true, command: { type: 'repairRod', rodId: 'bamboo_pro' }, ready: at('rod_shop') },
  buyBait: { changes: true, command: { type: 'buyBait', baitId: 'worm' }, ready: at('rod_shop') },
  selectBait: { changes: true, command: { type: 'selectBait', baitId: 'worm' }, ready: anywhere },
  claimRice: { changes: true, command: { type: 'claimRice' }, ready: at('rod_shop', 'lake_eco', (s) => (s.equipment.baits.rice = 0)) },
  buyFood: { changes: true, command: { type: 'buyFood', foodId: 'bread', use: 'bag' }, ready: at('food_shop') },
  eatFromBag: { changes: true, command: { type: 'eatFromBag', index: 0 }, ready: anywhere },
  sellFish: { changes: true, command: { type: 'sellFish', index: 0 }, ready: at('fish_shop') },
  sellAll: { changes: true, command: { type: 'sellAll' }, ready: at('fish_shop') },
  setMuted: { changes: true, command: { type: 'setMuted', muted: true }, ready: turn('hook') },
  guideDone: { changes: true, command: { type: 'guideDone' }, ready: anywhere },
  // Session ghi phần giữ lại trước khi gửi lệnh này, nên Game không cần yêu cầu lưu (DESIGN, Chơi lại từ đầu)
  reset: { changes: true, savedBySession: true, command: { type: 'reset' }, ready: anywhere },
  // chỉ thao tác mở phiên mới mới cần ghi ngay; các lần sau được ghi cùng giờ chơi
  userActive: { changes: true, command: { type: 'userActive' }, ready: anywhere },
  visibilityChanged: { changes: false, command: { type: 'visibilityChanged', visible: false }, ready: anywhere },
};

for (const [type, c] of Object.entries(CASES))
  test(`TC-T12.8: ${type} ${c.changes ? 'đổi tiến độ và yêu cầu lưu' : 'không đổi tiến độ'}`, () => {
    const game = c.ready();
    const before = game.snapshot();
    const { events, persist } = game.dispatch(c.command);
    expect(events.filter((e) => e.type === 'rejected')).toEqual([]);
    expect(JSON.stringify(game.snapshot()) !== JSON.stringify(before)).toBe(c.changes);
    if (c.changes) expect(persist).toBe(!c.savedBySession);
  });
