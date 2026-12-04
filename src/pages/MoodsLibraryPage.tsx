import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotFaceSvg } from '../components/RobotTwin';
import { LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { RobotMood } from '../types/orox';

interface MoodTileDef {
  mood: RobotMood;
  label: string;
  cat: 'favourites' | 'custom' | 'all';
}

const MOOD_TILES: MoodTileDef[] = [
  { mood: 'happy', label: 'Happy', cat: 'favourites' },
  { mood: 'love', label: 'Love', cat: 'favourites' },
  { mood: 'sleepy', label: 'Sleepy', cat: 'all' },
  { mood: 'dizzy', label: 'Dizzy', cat: 'all' },
  { mood: 'grumpy', label: 'Grumpy', cat: 'all' },
  { mood: 'wink', label: 'Wink', cat: 'favourites' },
  { mood: 'surprised', label: 'Surprised', cat: 'custom' },
  { mood: 'cool', label: 'Cool', cat: 'custom' },
];

export const MoodsLibraryPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'favourites' | 'custom'>('all');
  const [hoveredMood, setHoveredMood] = useState<RobotMood | null>(null);
  const reduced = useAppReducedMotion();
  const currentMood = useOroxStore((s) => s.deviceStatus.mood);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const setMood = useOroxStore((s) => s.setMood);
  const showToast = useOroxStore((s) => s.showToast);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const visible = MOOD_TILES.filter((t) => filter === 'all' || t.cat === filter);

  return (
    <div className="flex-1 flex flex-col justify-between pb-6">
      <header className="px-6 pt-12 pb-3 flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Expressions</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Moods</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/moods/display"
            aria-label="Display settings"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-lux-card border border-white/[0.08] text-lux-gold hover:border-lux-gold/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="14" rx="3" />
              <line x1="8" y1="21" x2="16" y2="21" />
            </svg>
          </Link>
          <Link
            to="/moods/reactions"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label uppercase text-lux-ivory hover:border-lux-gold/60 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
          >
            <svg
              className="w-3.5 h-3.5 text-lux-gold"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>Reactions</span>
          </Link>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-5 pt-1">
        <section aria-label="Filter moods" className="flex items-center gap-2" role="group">
          {(['all', 'favourites', 'custom'] as const).map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerTapFeedback('tick');
                  setFilter(f);
                }}
                className={`relative z-10 px-3.5 py-2 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active
                    ? 'text-lux-ivory'
                    : 'bg-lux-card/60 text-lux-secondary border border-white/[0.08] hover:text-lux-ivory'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="moods-filter-pill"
                    transition={{ duration: 0.24, ease: LUX_EASE }}
                    className="absolute inset-0 rounded-full bg-lux-card border border-lux-gold -z-10"
                  />
                )}
                {f}
              </button>
            );
          })}
        </section>

        <section aria-label="Mood face library" className="grid grid-cols-2 gap-3.5">
          {visible.map((tile, idx) => {
            const selected = currentMood === tile.mood;
            const previewing = hoveredMood === tile.mood;
            return (
              <motion.button
                key={tile.mood}
                type="button"
                aria-pressed={selected}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.28, delay: idx * 0.045, ease: LUX_EASE }}
                onHoverStart={() => setHoveredMood(tile.mood)}
                onHoverEnd={() => setHoveredMood(null)}
                onClick={() => void setMood(tile.mood, 'tap')}
                className="relative p-3 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col items-center gap-2.5 hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                {selected && (
                  <motion.span
                    layoutId="mood-tile-ring"
                    transition={{ duration: 0.3, ease: LUX_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-card border border-lux-gold ring-1 ring-lux-gold/50"
                  />
                )}
                <div
                  className={`w-full aspect-square rounded-screen bg-lux-glass border ${
                    selected ? 'border-lux-gold/40' : 'border-white/[0.08]'
                  } shadow-[inset_0_0_20px_rgba(246,239,217,0.12)] flex items-center justify-center p-3`}
                >
                  <RobotFaceSvg
                    mood={tile.mood}
                    color={eyeColor}
                    blinking={false}
                    reducedMotion={!previewing && !selected ? true : reduced}
                    className="w-full h-full"
                  />
                </div>
                <span
                  className={`font-mono text-lux-label uppercase ${
                    selected ? 'text-lux-gold' : 'text-lux-secondary'
                  }`}
                >
                  {tile.label}
                </span>
              </motion.button>
            );
          })}
        </section>
      </main>

      <div className="sticky bottom-4 z-20 flex justify-center pointer-events-none px-6 mt-5 pb-2">
        <LuxButton
          type="button"
          sweep
          onClick={() => {
            void setMood(currentMood, 'tap');
            showToast(`Previewing ${currentMood} on ORoX`);
          }}
          className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta shadow-[0_14px_34px_-6px_rgba(201,169,106,0.55),0_10px_28px_rgba(7,7,8,0.9)] backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="6 3 20 12 6 21 6 3" />
          </svg>
          <span>Preview {currentMood}</span>
        </LuxButton>
      </div>
    </div>
  );
};
