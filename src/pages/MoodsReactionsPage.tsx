import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotFaceSvg } from '../components/RobotTwin';
import { LUX_EASE } from '../components/MotionPrimitives';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { RobotMood } from '../types/orox';

const FACE_CYCLE: RobotMood[] = ['purr', 'happy', 'dizzy', 'surprised', 'wink', 'grumpy'];

export const MoodsReactionsPage: React.FC = () => {
  const reduced = useAppReducedMotion();
  const reactions = useOroxStore((s) => s.reactions);
  const sleepMinutes = useOroxStore((s) => s.sleepMinutes);
  const wakeOnTouch = useOroxStore((s) => s.wakeOnTouch);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const setReaction = useOroxStore((s) => s.setReaction);
  const setSleepMinutes = useOroxStore((s) => s.setSleepMinutes);
  const setWakeOnTouch = useOroxStore((s) => s.setWakeOnTouch);
  const setMood = useOroxStore((s) => s.setMood);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const cycleFace = (key: 'touch' | 'shake' | 'movement') => {
    const current = reactions[key].face;
    const next = FACE_CYCLE[(FACE_CYCLE.indexOf(current) + 1) % FACE_CYCLE.length];
    setReaction(key, { face: next });
    void setMood(next, 'tap');
  };

  const rows: { key: 'touch' | 'shake' | 'movement'; title: string; desc: string }[] = [
    { key: 'touch', title: 'Touch', desc: 'Top ceramic shell tap' },
    { key: 'shake', title: 'Shake', desc: 'Picked up or jostled' },
    { key: 'movement', title: 'Movement', desc: 'Desk motion nearby' },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-3 flex items-center gap-3.5">
        <Link
          to="/moods"
          aria-label="Back to Moods"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-lux-card border border-white/[0.08] text-lux-secondary hover:text-lux-ivory transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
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
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Sensors</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Reactions</h1>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-4 pt-1">
        {rows.map((row, idx) => {
          const item = reactions[row.key];
          return (
            <motion.section
              key={row.key}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.06, ease: LUX_EASE }}
              aria-label={`${row.title} reaction`}
              className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-sans text-lux-title text-lux-ivory">{row.title}</h2>
                  <p className="font-sans text-lux-caption text-lux-secondary">{row.desc}</p>
                </div>
                <motion.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  onClick={() => cycleFace(row.key)}
                  aria-label={`Change ${row.title} face, currently ${item.face}`}
                  className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-lux-bg border border-white/[0.08] hover:border-lux-gold/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
                >
                  <span className="w-8 h-6 rounded-screen bg-lux-glass border border-lux-gold/50 flex items-center justify-center overflow-hidden p-0.5">
                    <RobotFaceSvg
                      mood={item.face}
                      color={eyeColor}
                      reducedMotion={reduced}
                      className="w-6 h-4"
                    />
                  </span>
                  <span className="font-mono text-lux-label uppercase text-lux-ivory">
                    {item.face}
                  </span>
                </motion.button>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`${row.key}-sens`}
                    className="font-mono text-lux-label uppercase text-lux-secondary"
                  >
                    Sensitivity
                  </label>
                  <span className="font-mono text-lux-label text-lux-gold tabular-nums">
                    {item.sensitivity}%
                  </span>
                </div>
                <input
                  id={`${row.key}-sens`}
                  type="range"
                  min={0}
                  max={100}
                  value={item.sensitivity}
                  onChange={(e) =>
                    setReaction(row.key, { sensitivity: Number(e.target.value) })
                  }
                  className="lux-slider w-full"
                />
              </div>
            </motion.section>
          );
        })}

        <section
          aria-label="Sleep and wake settings"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-lux-title text-lux-ivory">Fall asleep after</span>
            <div className="flex items-center gap-1.5" role="group" aria-label="Sleep timeout">
              {([1, 5, 10] as const).map((min) => {
                const active = sleepMinutes === min;
                return (
                  <button
                    key={min}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      triggerTapFeedback('tick');
                      setSleepMinutes(min);
                    }}
                    className={`relative z-10 px-3 py-1.5 rounded-full font-mono text-lux-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                      active
                        ? 'text-lux-ivory'
                        : 'bg-lux-bg text-lux-secondary border border-white/[0.08]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sleep-timeout-pill"
                        transition={{ duration: 0.24, ease: LUX_EASE }}
                        className="absolute inset-0 rounded-full bg-lux-bg border border-lux-gold -z-10"
                      />
                    )}
                    {min}m
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
            <div>
              <p className="font-sans text-lux-title text-lux-ivory">Wake on touch</p>
              <p className="font-sans text-lux-caption text-lux-secondary">
                Tap shell to wake display
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={wakeOnTouch}
              aria-label="Wake on touch"
              onClick={() => {
                triggerTapFeedback('tick');
                setWakeOnTouch(!wakeOnTouch);
              }}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                wakeOnTouch ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className={`inline-block h-5 w-5 rounded-full ${
                  wakeOnTouch ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
                }`}
              />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
