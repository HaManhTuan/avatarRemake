import { expect, test } from 'vitest';
import type { Save } from '../../src/core/save.ts';
import type { Command } from '../../src/core/types.ts';
import { startGame } from '../support/game.ts';

/** Đang đứng trong Tiệm Câu ở phố, hoặc ở Lão Ngư của Hồ Sinh Thái. */
function shop(change: (s: Save) => void, scene: 'village' | 'lake_eco' = 'village') {
  const g = startGame({ scene, change });
  g.walk('rod_shop');
  expect(g.game.view().openPanel).toBe('rod_shop');
  return { ...g, send: (command: Command) => g.game.dispatch(command), save: () => g.game.snapshot()! };
}
const rejected = (command: Command['type'], why: object) => ({ events: [{ type: 'rejected', command, ...why }], persist: false });
const xu = (n: number) => (s: Save) => void (s.currency.xu = n);

test('TC-T10.1: mua Cần trúc rồi chọn dùng', () => {
  const { send, game } = shop(xu(600), 'lake_eco');
  expect(send({ type: 'buyRod', rodId: 'bamboo_pro' })).toEqual({ events: [{ type: 'xuChanged', delta: -500 }, { type: 'gearChanged' }], persist: true });
  // mua xong chưa tự đổi cần
  expect(game.view().gear!.equippedRodId).toBe('bamboo_old');
  expect(send({ type: 'equipRod', rodId: 'bamboo_pro' })).toEqual({ events: [{ type: 'gearChanged' }], persist: true });
  expect(game.view()).toMatchObject({ hud: { xu: 100, durability: 60, maxDurability: 60 }, gear: { equippedRodId: 'bamboo_pro' } });
});

test('TC-T10.2: thiếu 1 Xu thì không mua được; cần đã có thì không mua lại được', () => {
  const { send, game, save } = shop(xu(499));
  const before = save();
  const why = { reason: 'not_enough_xu', missing: 1 };
  expect(game.view().can({ type: 'buyRod', rodId: 'bamboo_pro' })).toEqual({ ok: false, ...why });
  expect(send({ type: 'buyRod', rodId: 'bamboo_pro' })).toEqual(rejected('buyRod', why));
  expect(send({ type: 'buyRod', rodId: 'bamboo_old' })).toEqual(rejected('buyRod', { reason: 'already_owned' }));
  expect(save()).toEqual(before);
});

test('chưa có cần thì không chọn dùng và không sửa được', () => {
  const { send } = shop(xu(9000));
  for (const type of ['equipRod', 'repairRod'] as const) expect(send({ type, rodId: 'iron_rod' })).toEqual(rejected(type, { reason: 'need_rod', rodId: 'iron_rod' }));
});

test('TC-T10.3: đủ Xu thì sửa hết', () => {
  const { send, game, save } = shop((s) => ((s.currency.xu = 200), (s.equipment.rods.bamboo_pro = 10)));
  expect(game.view().repair).toEqual([
    { rodId: 'bamboo_old', points: 0, price: 0, free: false },
    { rodId: 'bamboo_pro', points: 50, price: 100, free: false },
  ]);
  expect(send({ type: 'repairRod', rodId: 'bamboo_pro' })).toEqual({ events: [{ type: 'xuChanged', delta: -100 }, { type: 'gearChanged' }], persist: true });
  expect(save()).toMatchObject({ currency: { xu: 100 }, equipment: { rods: { bamboo_pro: 60 } } });
  expect(send({ type: 'repairRod', rodId: 'bamboo_pro' })).toEqual(rejected('repairRod', { reason: 'nothing_to_repair' }));
});

test('TC-T10.4: không đủ Xu thì sửa số điểm đủ tiền', () => {
  const { send, save } = shop((s) => ((s.currency.xu = 50), (s.equipment.rods.iron_rod = 0)));
  send({ type: 'repairRod', rodId: 'iron_rod' });
  expect(save()).toMatchObject({ currency: { xu: 2 }, equipment: { rods: { iron_rod: 12 } } });
  expect(send({ type: 'repairRod', rodId: 'iron_rod' })).toEqual(rejected('repairRod', { reason: 'not_enough_xu', missing: 2 }));
});

test.each([0, 9])('TC-T10.5: Cần tre hỏng, có %i Xu thì sửa miễn phí 10 điểm', (n) => {
  const { send, game, save } = shop((s) => ((s.currency.xu = n), (s.equipment.rods.bamboo_old = 0)));
  expect(game.view().repair).toEqual([{ rodId: 'bamboo_old', points: 10, price: 0, free: true }]);
  expect(send({ type: 'repairRod', rodId: 'bamboo_old' })).toEqual({ events: [{ type: 'gearChanged' }], persist: true });
  expect(save()).toMatchObject({ currency: { xu: n }, equipment: { rods: { bamboo_old: 10 } } });
  // còn độ bền thì hết miễn phí
  expect(game.view().repair[0]!.free).toBe(false);
});

test('TC-T10.6: có 10 Xu thì không miễn phí, sửa 10 điểm tốn 10 Xu', () => {
  const { send, game, save } = shop((s) => ((s.currency.xu = 10), (s.equipment.rods.bamboo_old = 0)));
  expect(game.view().repair).toEqual([{ rodId: 'bamboo_old', points: 10, price: 10, free: false }]);
  send({ type: 'repairRod', rodId: 'bamboo_old' });
  expect(save()).toMatchObject({ currency: { xu: 0 }, equipment: { rods: { bamboo_old: 10 } } });
});

test('chỉ Cần tre được sửa miễn phí', () => {
  const { send } = shop((s) => ((s.currency.xu = 0), (s.equipment.rods.bamboo_pro = 0)));
  expect(send({ type: 'repairRod', rodId: 'bamboo_pro' })).toEqual(rejected('repairRod', { reason: 'not_enough_xu', missing: 2 }));
});

test('TC-T10.7: mua gói 5 Mồi VIP', () => {
  const { send, save } = shop(xu(200));
  expect(send({ type: 'buyBait', baitId: 'vip_bait' })).toEqual({ events: [{ type: 'xuChanged', delta: -200 }, { type: 'gearChanged' }], persist: true });
  expect(save()).toMatchObject({ currency: { xu: 0 }, equipment: { baits: { vip_bait: 5 } } });
  expect(send({ type: 'buyBait', baitId: 'worm' })).toEqual(rejected('buyBait', { reason: 'not_enough_xu', missing: 50 }));
});

test('mồi cơm không bán', () => {
  const { send, save } = shop(xu(9000));
  const before = save();
  expect(send({ type: 'buyBait', baitId: 'rice' })).toEqual(rejected('buyBait', { reason: 'not_here' }));
  expect(save()).toEqual(before);
});

test('TC-T10.8: hết mồi cơm thì xin được 5, không mất Xu', () => {
  const { send, save } = shop((s) => (s.equipment.baits.rice = 0));
  expect(send({ type: 'claimRice' })).toEqual({ events: [{ type: 'gearChanged' }], persist: true });
  expect(save()).toMatchObject({ currency: { xu: 500 }, equipment: { baits: { rice: 5 } } });
});

test('TC-T10.9: còn 1 mồi cơm thì chưa xin được', () => {
  const { send } = shop((s) => (s.equipment.baits.rice = 1));
  expect(send({ type: 'claimRice' })).toEqual(rejected('claimRice', { reason: 'rice_not_empty' }));
});

test('TC-T10.10: chọn mồi trùn rồi quăng thì chỉ mất mồi trùn', () => {
  const { send, walk, save } = shop((s) => Object.assign(s.equipment.baits, { rice: 10, worm: 2 }), 'lake_eco');
  expect(send({ type: 'selectBait', baitId: 'worm' })).toEqual({ events: [{ type: 'gearChanged' }], persist: true });
  send({ type: 'closePanel' });
  walk({ x: 240, y: 143 });
  expect(send({ type: 'cast' }).events).toEqual([{ type: 'castStarted' }]);
  expect(save().equipment.baits).toMatchObject({ rice: 10, worm: 1 });
  // đang trong lượt thì không đổi trang bị được
  expect(send({ type: 'selectBait', baitId: 'rice' })).toEqual(rejected('selectBait', { reason: 'busy' }));
  expect(send({ type: 'equipRod', rodId: 'bamboo_old' })).toEqual(rejected('equipRod', { reason: 'busy' }));
});

test('TC-T10.11: không đứng ở cửa hàng thì mọi giao dịch bị từ chối', () => {
  const { game } = startGame({ change: (s) => ((s.currency.xu = 9000), (s.equipment.rods.bamboo_old = 0), (s.equipment.baits.rice = 0)) });
  const before = game.snapshot();
  for (const command of [
    { type: 'buyRod', rodId: 'bamboo_pro' },
    { type: 'repairRod', rodId: 'bamboo_old' },
    { type: 'buyBait', baitId: 'worm' },
    { type: 'claimRice' },
  ] as const)
    expect(game.dispatch(command)).toEqual(rejected(command.type, { reason: 'not_here' }));
  expect(game.snapshot()).toEqual(before);
});

test('TC-T10.11: đang mở bảng khác thì cũng không mua được', () => {
  const { game, walk } = startGame({ change: xu(600) });
  walk('bus_stop');
  expect(game.view().openPanel).toBe('routes');
  expect(game.dispatch({ type: 'buyRod', rodId: 'bamboo_pro' })).toEqual(rejected('buyRod', { reason: 'not_here' }));
});

test('chọn cần và mồi thì không cần đứng ở cửa hàng', () => {
  const { game } = startGame({ change: (s) => (s.equipment.rods.bamboo_pro = 60) });
  game.dispatch({ type: 'equipRod', rodId: 'bamboo_pro' });
  game.dispatch({ type: 'selectBait', baitId: 'worm' });
  expect(game.view().gear).toMatchObject({ equippedRodId: 'bamboo_pro', selectedBaitId: 'worm' });
});

test('TC-T10.12: Tiệm Câu mở khi đã tới, hàng và giá giống hệt Lão Ngư', () => {
  const town = startGame({ change: xu(600) });
  town.game.dispatch({ type: 'walkTo', to: 'rod_shop' });
  expect(town.game.view()).toMatchObject({ phase: 'walking', openPanel: null });
  town.wait(60_000);
  const [a, b] = [town.game, shop(xu(600), 'lake_eco').game];
  const { rods, equippedRodId } = a.view().gear!;
  expect({ rods, equippedRodId }).toEqual({ rods: { bamboo_old: 30 }, equippedRodId: 'bamboo_old' });
  for (const command of [
    { type: 'buyRod', rodId: 'iron_rod' },
    { type: 'buyBait', baitId: 'worm' },
    { type: 'buyRod', rodId: 'bamboo_pro' },
    { type: 'claimRice' },
  ] as const)
    expect(a.dispatch(command)).toEqual(b.dispatch(command));
  expect(a.view()).toMatchObject({ hud: { xu: 50 }, gear: { rods: { bamboo_pro: 60 } } });
});

test('TC-T10.14, EC1: hết sạch Xu, mồi và cần hỏng vẫn câu tiếp được', () => {
  const { send, walk, save } = shop((s) => ((s.currency.xu = 0), (s.equipment.rods.bamboo_old = 0), (s.equipment.baits.rice = 0)));
  send({ type: 'repairRod', rodId: 'bamboo_old' });
  send({ type: 'claimRice' });
  expect(save()).toMatchObject({ currency: { xu: 0 }, equipment: { rods: { bamboo_old: 10 }, baits: { rice: 5 } } });
  send({ type: 'closePanel' });
  walk('bus_stop');
  send({ type: 'enterLake', lakeId: 'lake_eco', pay: 'once' });
  walk({ x: 240, y: 143 });
  expect(send({ type: 'cast' }).events).toEqual([{ type: 'castStarted' }]);
});
