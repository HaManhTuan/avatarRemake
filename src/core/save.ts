import { type BaitId, BAITS } from './data/baits.ts';
import { FISH } from './data/fish.ts';
import { type FoodId, FOODS } from './data/foods.ts';
import { type LakeId, LAKES } from './data/lakes.ts';
import { BAG_MAX, BASKET_MAX, OUTFITS_PER_GENDER, START_XU, STAT_MAX } from './data/limits.ts';
import { QUESTS, QUESTS_PER_DAY, type QuestType } from './data/quests.ts';
import { type RodId, RODS } from './data/rods.ts';

export type Gender = 'male' | 'female';
export type SceneId = 'village' | LakeId;

export interface Profile {
  name: string;
  gender: Gender;
  outfitId: string;
}
export interface CaughtFish {
  speciesId: string;
  weight: number;
  value: number;
}
export interface Quest {
  type: QuestType;
  target: number;
  progress: number;
  /** Chỉ có ở việc theo hồ. */
  lakeId?: LakeId;
  rewarded: boolean;
}
export interface DayStats {
  sessions: number;
  activeSeconds: number;
  casts: number;
}

export interface Save {
  version: 1;
  profile: Profile;
  currency: { xu: number };
  /** `hunger` là độ no: 100 là no, 0 là đói. */
  stats: { stamina: number; hunger: number };
  location: { sceneId: SceneId; unlockedLakes: LakeId[] };
  equipment: { equippedRodId: RodId; rods: Partial<Record<RodId, number>>; selectedBaitId: BaitId; baits: Record<BaitId, number> };
  foodBag: FoodId[];
  basket: CaughtFish[];
  /** `date` rỗng là chưa bốc nhiệm vụ lần nào. */
  quests: { date: string; items: Quest[]; bonusPaid: boolean };
  records: { totalCaught: number; totalMissed: number; heaviestFishKg: number };
  /** `lastInputAt` bằng 0 và `sessionDay` rỗng là chưa có phiên nào. */
  telemetry: { days: Record<string, DayStats>; lastInputAt: number; sessionDay: string };
  settings: { muted: boolean; guideSeen: boolean };
}

/** Chép dữ liệu bản lưu; mọi thứ trong đó đều là JSON. */
export const clone = <T>(data: T): T => JSON.parse(JSON.stringify(data)) as T;

/** Phần giữ lại khi chơi lại từ đầu (BR17). */
export type Carry = Pick<Save, 'quests' | 'telemetry' | 'settings'>;

export function carryOf(save: Save): Carry {
  return clone({ quests: save.quests, telemetry: save.telemetry, settings: save.settings });
}

/** Bản lưu của nhân vật vừa tạo (BR2). */
export function createSave(profile: Profile): Save {
  return {
    version: 1,
    profile: { ...profile },
    currency: { xu: START_XU },
    stats: { stamina: STAT_MAX, hunger: STAT_MAX },
    location: { sceneId: 'village', unlockedLakes: ['lake_eco'] },
    equipment: {
      equippedRodId: 'bamboo_old',
      rods: { bamboo_old: RODS[0].maxDurability },
      selectedBaitId: 'rice',
      baits: { rice: 10, worm: 2, shrimp: 0, vip_bait: 0 },
    },
    foodBag: [],
    basket: [],
    quests: { date: '', items: [], bonusPaid: false },
    records: { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 },
    telemetry: { days: {}, lastInputAt: 0, sessionDay: '' },
    settings: { muted: false, guideSeen: false },
  };
}

/** Mã các bộ đồ của một giới tính: `male1`, `male2`... */
export const outfitsOf = (gender: Gender): string[] => Array.from({ length: OUTFITS_PER_GENDER }, (_, i) => `${gender}${i + 1}`);

/** Kiểm tên theo BR1. Tên phải được bỏ dấu cách hai đầu và chuẩn hóa NFC trước. */
export function nameProblem(name: string): 'name_length' | 'name_chars' | null {
  const length = [...name].length;
  if (length < 2 || length > 12) return 'name_length';
  return /^[\p{L}\p{M}\p{N} _]+$/u.test(name) ? null : 'name_chars';
}

class Invalid extends Error {}
type Dict = Record<string, unknown>;

function check(ok: boolean): asserts ok {
  if (!ok) throw new Invalid();
}
function dict(v: unknown): Dict {
  check(typeof v === 'object' && v !== null && !Array.isArray(v));
  return v as Dict;
}
function list(v: unknown, max: number): unknown[] {
  check(Array.isArray(v) && v.length <= max);
  return v;
}
function num(v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  check(typeof v === 'number' && v >= min && v <= max);
  return v;
}
function int(v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  check(Number.isInteger(v));
  return num(v, min, max);
}
function bool(v: unknown): boolean {
  check(typeof v === 'boolean');
  return v;
}
function str(v: unknown): string {
  check(typeof v === 'string');
  return v;
}
function day(v: unknown): string {
  const s = str(v);
  check(s === '' || /^\d{4}-\d{2}-\d{2}$/.test(s));
  return s;
}
/** Tìm dòng trong bảng số theo mã. */
function row<T extends { id: string }>(table: readonly T[], id: unknown): T {
  const found = table.find((r) => r.id === id);
  check(found !== undefined);
  return found;
}

/** Đọc bản lưu. Trả `null` khi dữ liệu hỏng, không bao giờ ném lỗi. Trường lạ bị bỏ qua. */
export function parseSave(raw: string): Save | null {
  return attempt(() => readSave(JSON.parse(raw)));
}

/** Đọc phần giữ lại, cùng cách kiểm với bản lưu. */
export function parseCarry(raw: string): Carry | null {
  return attempt(() => readCarry(dict(JSON.parse(raw))));
}

function attempt<T>(read: () => T): T | null {
  try {
    return read();
  } catch (e) {
    if (e instanceof Invalid || e instanceof SyntaxError) return null;
    throw e;
  }
}

function readSave(value: unknown): Save {
  const s = dict(value);
  check(s.version === 1);
  const equipment = dict(s.equipment);
  const rods: Save['equipment']['rods'] = {};
  for (const [id, durability] of Object.entries(dict(equipment.rods))) {
    const rod = row(RODS, id);
    rods[rod.id] = int(durability, 0, rod.maxDurability);
  }
  const equippedRodId = row(RODS, equipment.equippedRodId).id;
  check(rods.bamboo_old !== undefined && rods[equippedRodId] !== undefined);

  const rawBaits = dict(equipment.baits);
  const baits = Object.fromEntries(BAITS.map((b) => [b.id, int(rawBaits[b.id] ?? 0)])) as Record<BaitId, number>;

  const location = dict(s.location);
  const unlockedLakes = list(location.unlockedLakes, LAKES.length).map((id) => row(LAKES, id).id);
  check(unlockedLakes.includes('lake_eco') && new Set(unlockedLakes).size === unlockedLakes.length);

  const stats = dict(s.stats);
  const records = dict(s.records);
  return {
    version: 1,
    profile: readProfile(s.profile),
    currency: { xu: int(dict(s.currency).xu) },
    stats: { stamina: int(stats.stamina, 0, STAT_MAX), hunger: int(stats.hunger, 0, STAT_MAX) },
    location: { sceneId: location.sceneId === 'village' ? 'village' : row(LAKES, location.sceneId).id, unlockedLakes },
    equipment: { equippedRodId, rods, selectedBaitId: row(BAITS, equipment.selectedBaitId).id, baits },
    foodBag: list(s.foodBag, BAG_MAX).map((id) => row(FOODS, id).id),
    basket: list(s.basket, BASKET_MAX).map(readFish),
    records: { totalCaught: int(records.totalCaught), totalMissed: int(records.totalMissed), heaviestFishKg: num(records.heaviestFishKg) },
    ...readCarry(s),
  };
}

function readCarry(s: Dict): Carry {
  const quests = dict(s.quests);
  const telemetry = dict(s.telemetry);
  const settings = dict(s.settings);
  return {
    quests: { date: day(quests.date), items: list(quests.items, QUESTS_PER_DAY).map(readQuest), bonusPaid: bool(quests.bonusPaid) },
    telemetry: { days: readDays(telemetry.days), lastInputAt: num(telemetry.lastInputAt), sessionDay: day(telemetry.sessionDay ?? '') },
    settings: { muted: bool(settings.muted ?? false), guideSeen: bool(settings.guideSeen ?? false) },
  };
}

function readProfile(value: unknown): Profile {
  const p = dict(value);
  const name = str(p.name);
  check(nameProblem(name) === null);
  check(p.gender === 'male' || p.gender === 'female');
  const outfitId = str(p.outfitId);
  check(outfitsOf(p.gender).includes(outfitId));
  return { name, gender: p.gender, outfitId };
}

function readFish(value: unknown): CaughtFish {
  const f = dict(value);
  const species = row(FISH, f.speciesId);
  return { speciesId: species.id, weight: num(f.weight, species.minKg, species.maxKg), value: int(f.value) };
}

function readQuest(value: unknown): Quest {
  const q = dict(value);
  const known = QUESTS.find((k) => k.type === q.type);
  check(known !== undefined);
  const quest: Quest = { type: known.type, target: int(q.target, 1), progress: int(q.progress), rewarded: bool(q.rewarded) };
  if (known.type === 'catch_at_lake') quest.lakeId = row(LAKES, q.lakeId).id;
  return quest;
}

function readDays(value: unknown): Record<string, DayStats> {
  return Object.fromEntries(
    Object.entries(dict(value)).map(([date, v]) => {
      check(date !== '');
      const d = dict(v);
      return [day(date), { sessions: int(d.sessions), activeSeconds: num(d.activeSeconds), casts: int(d.casts) }];
    }),
  );
}
