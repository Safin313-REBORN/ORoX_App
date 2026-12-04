import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';

const CIRCUMFERENCE = 2 * Math.PI * 88;

export const FocusTimerPage: React.FC = () => {
  const reduced = useAppReducedMotion();
  const presetMinutes = useOroxStore((s) => s.focusPresetMinutes);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const setPresetMinutes = useOroxStore((s) => s.setFocusPresetMinutes);
  const setMood = useOroxStore((s) => s.setMood);
  const showToast = useOroxStore((s) => s.showToast);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const [secondsLeft, setSecondsLeft] = useState(presetMinutes * 60);
  const [running, setRunning] = useState(false);

  const totalSeconds = presetMinutes * 60;
  const progress = secondsLeft / totalSeconds;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const finished = secondsLeft === 0;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          void setMood('purr', 'hold');
          showToast('Focus complete — ORoX is purring');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, setMood, showToast]);

  const selectPreset = (min: 15 | 25 | 45) => {
    triggerTapFeedback('tick');
    setRunning(false);
    setPresetMinutes(min);
    setSecondsLeft(min * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-3 flex items-center gap-3.5">
        <Link
          to="/routines"
          aria-label="Back to Routines"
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
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Deep Work</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Focus</h1>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col justify-center gap-7">
        <section aria-label="Focus timer" className="flex items-center justify-between gap-4">
          <div className="relative w-48 h-48 flex items-center justify-center shrink-0">
            {finished && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={
                  reduced
                    ? { opacity: 0.25 }
                    : { opacity: [0.15, 0.35, 0.15], scale: [0.98, 1.05, 0.98] }
                }
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-4 rounded-full bg-lux-gold blur-2xl"
                aria-hidden="true"
              />
            )}

            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="88"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="3"
                fill="none"
              />
              <motion.circle
                cx="100"
                cy="100"
                r="88"
                stroke="#C9A96A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.65, ease: LUX_EASE }}
                fill="none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={formatted}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="font-sans font-light text-lux-timer text-lux-ivory tabular-nums"
                >
                  {formatted}
                </motion.span>
              </AnimatePresence>
              <span className="font-mono text-lux-label uppercase text-lux-gold mt-1">
                {finished ? 'Complete' : running ? 'Focusing' : 'Session'}
              </span>
            </div>
          </div>

          <div className="w-24 shrink-0">
            <RobotTwin
              mood={finished ? 'purr' : 'cool'}
              eyeColor={eyeColor}
              size="compact"
              showWordmark={false}
              showReflection={false}
              ledTone="gold"
            />
          </div>
        </section>

        <section
          aria-label="Duration presets"
          className="flex items-center justify-center gap-3"
          role="group"
        >
          {([15, 25, 45] as const).map((min) => {
            const active = presetMinutes === min;
            return (
              <button
                key={min}
                type="button"
                aria-pressed={active}
                onClick={() => selectPreset(min)}
                className={`relative z-10 px-5 py-2.5 rounded-full font-mono text-lux-label tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active
                    ? 'text-lux-ivory'
                    : 'bg-lux-card text-lux-secondary border border-white/[0.08]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="focus-preset-pill"
                    transition={{ duration: 0.24, ease: LUX_EASE }}
                    className="absolute inset-0 rounded-full bg-lux-card border border-lux-gold -z-10"
                  />
                )}
                {min}
              </button>
            );
          })}
        </section>

        <section aria-label="Timer controls" className="grid grid-cols-2 gap-3">
          <LuxButton
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setRunning((r) => !r);
            }}
            className="py-3.5 px-5 rounded-full bg-lux-card border border-lux-gold/70 text-lux-ivory font-sans text-lux-cta inline-flex items-center justify-center gap-2 hover:border-lux-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
          >
            {running ? (
              <>
                <svg
                  className="w-4 h-4 text-lux-gold"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="9" y1="6" x2="9" y2="18" />
                  <line x1="15" y1="6" x2="15" y2="18" />
                </svg>
                <span>Pause</span>
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 text-lux-gold"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="7 5 19 12 7 19 7 5" />
                </svg>
                <span>Start</span>
              </>
            )}
          </LuxButton>

          <LuxButton
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            className="py-3.5 px-5 rounded-full bg-lux-card border border-white/[0.08] text-lux-secondary font-sans text-lux-cta inline-flex items-center justify-center gap-2 hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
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
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
            <span>End</span>
          </LuxButton>
        </section>

        <p className="text-center font-mono text-lux-label uppercase text-lux-secondary">
          ORoX will purr when you finish
        </p>
      </main>
    </div>
  );
};
