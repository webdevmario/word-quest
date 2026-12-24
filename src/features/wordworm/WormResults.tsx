import clsx from 'clsx';
import { BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';

import { useNav } from '@/app/nav';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { localMeaning } from '@/dictionary/lookup';
import { rain } from '@/fx/confetti';
import { sound } from '@/fx/sound';
import type { Badge } from '@/game/progression';
import { useAppData } from '@/store/appStore';

/** A word made during one Word Worm game. */
export interface WormWord {
  word: string;
  points: number;
  /** First time this word went into the Word Book. */
  isNew: boolean;
  isBonus: boolean;
}

/** How many words the recap shows with their meanings. */
const RECAP_SIZE = 5;

export interface WormResultsData {
  reason: 'fire' | 'finished';
  score: number;
  words: WormWord[];
  bestWord: { word: string; points: number } | null;
  chapter: number;
  badges: Badge[];
}

export function WormResults({
  data,
  onPlayAgain,
  onChangeGame,
}: {
  data: WormResultsData | null;
  onPlayAgain: () => void;
  onChangeGame: () => void;
}) {
  useEffect(() => {
    if (data) {
      rain();
      sound.fanfare();
    }
  }, [data]);

  const longest =
    data?.words.reduce((a, w) => (w.word.length > a.length ? w.word : a), '') ??
    '';
  // Meanings wait for the end of the game, so play stays quick.
  const recap = [...(data?.words ?? [])]
    .sort((a, b) => b.points - a.points || b.word.length - a.word.length)
    .slice(0, RECAP_SIZE);

  return (
    <Modal
      open={!!data}
      title={
        data?.reason === 'fire'
          ? 'The fire reached the shelf!'
          : 'Great reading!'
      }
      className="text-center"
    >
      {data && (
        <>
          <p className="mt-1 text-ink-soft">
            {data.reason === 'fire'
              ? 'Use burning tiles in words to put them out before they reach the bottom.'
              : 'Here’s how your game went.'}
          </p>
          <motion.p
            className="mt-4 font-display text-6xl font-semibold tabular-nums"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
          >
            {data.score.toLocaleString()}
          </motion.p>
          <p className="text-ink-soft">points</p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white/60 p-2">
              <dt className="text-xs text-ink-soft">Words</dt>
              <dd className="text-xl font-bold">{data.words.length}</dd>
            </div>
            <div className="rounded-2xl bg-white/60 p-2">
              <dt className="text-xs text-ink-soft">Longest</dt>
              <dd
                className={clsx(
                  'truncate font-bold',
                  longest.length > 7
                    ? 'text-sm leading-7'
                    : longest.length > 5
                      ? 'text-base leading-7'
                      : 'text-xl'
                )}
              >
                {longest || '—'}
              </dd>
            </div>
            <div className="rounded-2xl bg-white/60 p-2">
              <dt className="text-xs text-ink-soft">Chapter</dt>
              <dd className="text-xl font-bold">{data.chapter}</dd>
            </div>
          </dl>
          {recap.length > 0 && (
            <section className="mt-5 text-left">
              <h3 className="font-display text-lg font-semibold">
                Your best words
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {recap.map((w, i) => (
                  <motion.li
                    key={`${w.word}-${i}`}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                  >
                    <RecapWord item={w} />
                  </motion.li>
                ))}
              </ul>
              <p className="mt-2 text-center text-sm text-ink-soft">
                {data.words.length === 1
                  ? 'Your word is in your Word Book.'
                  : `All ${data.words.length} words are in your Word Book.`}
              </p>
            </section>
          )}
          {data.badges.length > 0 && (
            <p className="mt-3 rounded-2xl bg-parchment-300/40 px-3 py-2">
              {data.badges.map((b) => (
                <span key={b.id} className="mx-2 inline-block font-semibold">
                  {b.icon} {b.name}
                </span>
              ))}
            </p>
          )}
          <div className="mt-6 flex gap-3">
            <Button className="flex-1 !px-3" onClick={onChangeGame}>
              Change game
            </Button>
            <Button
              variant="gilt"
              className="flex-1 !px-3"
              onClick={onPlayAgain}
            >
              Play again
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}

/** One recap row: the word, its points and a kid-friendly meaning. */
function RecapWord({ item }: { item: WormWord }) {
  const { openCard } = useNav();
  const custom = useAppData((d) => d.custom.definitions);
  const meaning = localMeaning(item.word, custom);
  return (
    <button
      type="button"
      onClick={() => openCard(item.word)}
      className="flex w-full items-start gap-3 rounded-2xl bg-white/60 px-3 py-2 text-left hover:bg-white/80"
    >
      <BookOpen className="mt-1 size-5 shrink-0 text-gilt-700" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-display text-lg font-semibold">
            {item.word.charAt(0) + item.word.slice(1).toLowerCase()}
          </span>
          {item.isBonus && (
            <span className="rounded-full bg-gilt-300 px-2 text-xs font-bold text-ink">
              Bonus word
            </span>
          )}
          {item.isNew && (
            <span className="rounded-full bg-emerald px-2 text-xs font-bold text-white">
              New
            </span>
          )}
        </span>
        <span className="line-clamp-2 block text-sm text-ink-soft">
          {meaning ? meaning.definition : 'Tap to see what it means.'}
        </span>
      </span>
      <span className="shrink-0 font-bold text-emerald tabular-nums">
        +{item.points.toLocaleString()}
      </span>
    </button>
  );
}
