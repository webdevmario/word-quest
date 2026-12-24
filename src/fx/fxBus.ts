import { useSyncExternalStore } from 'react';

import { burst, GOLD, JEWELS, sparks } from '@/fx/confetti';
import { buzz } from '@/fx/haptics';
import { sound } from '@/fx/sound';
import type { Badge, Title } from '@/game/progression';
import type { Tier } from '@/game/scoring';

/**
 * Celebrations are fired from game code and drawn by <FxLayer />. Keeping them
 * in a tiny external store lets any component trigger one without prop wiring.
 */

export interface Point {
  x: number;
  y: number;
}

export interface WordCelebration {
  id: number;
  word: string;
  points: number;
  tier: Tier;
  color: string;
  /** Where the banner appears (usually the board's center). */
  center: Point;
  /** Where the score flies from (usually the word's center). */
  from: Point;
  chips: string[];
  /** A small label instead of the full banner, so the board stays visible. */
  compact: boolean;
}

/** A short game message: a hint, a warning, or what just happened. */
export interface GameMessage {
  id: number;
  text: string;
  tone: 'info' | 'warn';
}

/** Points that fly from the word up to the score. */
export interface Flyer {
  id: number;
  from: Point;
  to: Point;
  label: string;
}

interface FxState {
  word: WordCelebration | null;
  toasts: { id: number; badge: Badge }[];
  title: { id: number; title: Title } | null;
  message: GameMessage | null;
  flyers: Flyer[];
}

let state: FxState = {
  word: null,
  toasts: [],
  title: null,
  message: null,
  flyers: [],
};
const listeners = new Set<() => void>();
let nextId = 1;

function set(change: Partial<FxState>) {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
}

export function useFx<T>(select: (s: FxState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state)
  );
}

const centerOf = (r: DOMRect): Point => ({
  x: r.left + r.width / 2,
  y: r.top + r.height / 2,
});

/** Center of the first visible element matching the selector. */
function visibleTarget(selector: string): Point | null {
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return centerOf(rect);
    }
  }
  return null;
}

function addFlyers(flyers: Omit<Flyer, 'id'>[], lifetime: number) {
  const added = flyers.map((f) => ({ ...f, id: nextId++ }));
  set({ flyers: [...state.flyers, ...added] });
  const ids = new Set(added.map((f) => f.id));
  setTimeout(
    () => set({ flyers: state.flyers.filter((f) => !ids.has(f.id)) }),
    lifetime
  );
}

let messageTimer: ReturnType<typeof setTimeout> | undefined;

/** Shows a short message bubble, e.g. a hint or a fire warning. */
export function say(
  text: string,
  tone: GameMessage['tone'] = 'info',
  ms = 2800
) {
  clearTimeout(messageTimer);
  const message = { id: nextId++, text, tone };
  set({ message });
  messageTimer = setTimeout(() => {
    if (state.message?.id === message.id) {
      set({ message: null });
    }
  }, ms);
}

export interface CelebrateInput {
  word: string;
  points: number;
  tier: Tier;
  color: string;
  /** Screen rects of the tiles that made the word, in order. */
  tiles: DOMRect[];
  /** The board's rect; the banner centers on it. */
  board: DOMRect;
  chips?: string[];
  /**
   * Show a small label centered on this rect instead of the big banner over
   * the board. Word Worm uses it so kids can watch the tiles fall.
   */
  compactAt?: DOMRect;
}

let wordTimer: ReturnType<typeof setTimeout> | undefined;

/** The big moment: sparks from every tile, banner, score fly-up, sound, buzz. */
export function celebrate(input: CelebrateInput) {
  const { tiles, tier } = input;
  const big = tier === 'excellent' || tier === 'superb' || tier === 'legendary';
  const colors = [input.color, ...GOLD];
  tiles.forEach((rect, i) => {
    setTimeout(() => {
      const p = centerOf(rect);
      sparks(p.x, p.y, big ? 16 : 10, colors, big ? 1.3 : 1);
    }, i * 40);
  });

  const first = tiles[0];
  const last = tiles[tiles.length - 1];
  const from =
    first && last
      ? centerOf(
          new DOMRect(
            Math.min(first.left, last.left),
            Math.min(first.top, last.top),
            Math.abs(last.left - first.left) + first.width,
            Math.abs(last.top - first.top) + first.height
          )
        )
      : centerOf(input.board);
  const center = centerOf(input.compactAt ?? input.board);

  if (big) {
    setTimeout(
      () =>
        burst(
          centerOf(input.board).x,
          centerOf(input.board).y,
          tier === 'legendary' ? 140 : 70,
          [input.color, ...GOLD, ...JEWELS]
        ),
      tiles.length * 40
    );
  }

  clearTimeout(wordTimer);
  const celebration: WordCelebration = {
    id: nextId++,
    word: input.word,
    points: input.points,
    tier,
    color: input.color,
    center,
    from,
    chips: input.chips ?? [],
    compact: !!input.compactAt,
  };
  set({ word: celebration });
  wordTimer = setTimeout(
    () => {
      if (state.word?.id === celebration.id) {
        set({ word: null });
      }
    },
    big ? 1900 : 1300
  );

  const to = visibleTarget('[data-score-target]');
  if (to) {
    addFlyers([{ from, to, label: `+${input.points}` }], 1000);
  }

  sound.success(tier, input.word.length);
  buzz(tier);
}

export function badgeToast(badge: Badge) {
  const toast = { id: nextId++, badge };
  set({ toasts: [...state.toasts, toast] });
  sound.badge();
  setTimeout(
    () => set({ toasts: state.toasts.filter((t) => t.id !== toast.id) }),
    4200
  );
}

/** Shows badges one after another so they don't arrive in a pile. */
export function queueBadges(badges: Badge[], delay = 900) {
  badges.forEach((b, i) => setTimeout(() => badgeToast(b), delay + i * 800));
}

export function titleReveal(title: Title, delay = 1600) {
  setTimeout(() => {
    set({ title: { id: nextId++, title } });
    sound.fanfare();
  }, delay);
}

export function dismissTitle() {
  set({ title: null });
}
