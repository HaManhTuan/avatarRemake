import type { GameEvent } from '../core/types.ts';

export type SoundName = 'cast' | 'bite' | 'key' | 'won' | 'lost';
export type AudioContextLike = Pick<AudioContext, 'currentTime' | 'state' | 'destination' | 'resume' | 'createGain' | 'createOscillator'>;

/** Một nốt: bắt đầu ở giây `at`, dài `for`, trượt từ `from` tới `to` (Hz). */
interface Note {
  at: number;
  for: number;
  from: number;
  to?: number;
  wave?: OscillatorType;
  /** Độ to so với các nốt khác. */
  loud?: number;
}
const TUNES: Record<SoundName, readonly Note[]> = {
  // dây vút đi rồi phao chạm nước
  cast: [{ at: 0, for: 0.22, from: 320, to: 980, loud: 0.5 }, { at: 0.24, for: 0.12, from: 260, to: 120 }],
  // hai tiếng gọi gấp, phải nghe được ngay
  bite: [{ at: 0, for: 0.09, from: 880, wave: 'triangle', loud: 1.3 }, { at: 0.11, for: 0.16, from: 1175, wave: 'triangle', loud: 1.3 }],
  key: [{ at: 0, for: 0.06, from: 660, wave: 'triangle', loud: 0.6 }],
  won: [523, 659, 784, 1047].map((from, i) => ({ at: i * 0.09, for: i === 3 ? 0.3 : 0.12, from, wave: 'triangle' as const })),
  lost: [{ at: 0, for: 0.18, from: 392, to: 330 }, { at: 0.2, for: 0.34, from: 294, to: 165 }],
};
const VOLUME = 0.16;

/** Tiếng của một sự kiện; phím sai dùng cùng tiếng phím nhưng trầm hẳn. */
export function soundOf(event: GameEvent): { name: SoundName; pitch: number } | null {
  if (event.type === 'castStarted') return { name: 'cast', pitch: 1 };
  if (event.type === 'bite') return { name: 'bite', pitch: 1 };
  if (event.type === 'keyAccepted') return { name: 'key', pitch: 1 };
  if (event.type === 'keyWrong') return { name: 'key', pitch: 0.35 };
  if (event.type === 'turnEnded') return { name: event.outcome === 'won' ? 'won' : 'lost', pitch: 1 };
  return null;
}

const browserContext = (): AudioContextLike | null => (typeof AudioContext === 'undefined' ? null : new AudioContext());

/** Hiệu ứng tạo bằng Web Audio, không có file nào. Không có loa thì im lặng, không bao giờ ném lỗi. */
export function createAudio(make: () => AudioContextLike | null = browserContext) {
  let context: AudioContextLike | null | undefined;
  let muted = false;
  function attempt(work: () => void): void {
    try {
      work();
    } catch {
      // mất tiếng không được làm hỏng ván chơi
    }
  }
  return {
    /** Gọi ở mỗi click hay phím: trình duyệt chỉ cho phát tiếng sau thao tác của người chơi. */
    unlock(): void {
      attempt(() => {
        if (context === undefined) {
          context = null;
          context = make();
        }
        if (context?.state === 'suspended') void context.resume().catch(() => {});
      });
    },
    setMuted: (value: boolean) => void (muted = value),
    play(name: SoundName, pitch = 1): void {
      if (muted || !context) return;
      const out = context;
      attempt(() => {
        for (const n of TUNES[name]) {
          const start = out.currentTime + n.at;
          const end = start + n.for;
          const osc = out.createOscillator();
          const gain = out.createGain();
          osc.type = n.wave ?? 'sine';
          osc.frequency.setValueAtTime(n.from * pitch, start);
          osc.frequency.exponentialRampToValueAtTime((n.to ?? n.from) * pitch, end);
          // vào và ra đều êm, để loa không kêu lụp bụp
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(VOLUME * (n.loud ?? 1), start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          osc.connect(gain);
          gain.connect(out.destination);
          osc.start(start);
          osc.stop(end + 0.02);
        }
      });
    },
  };
}
