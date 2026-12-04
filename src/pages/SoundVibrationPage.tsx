import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { SoundPack } from '../types/orox';

const PACKS: { id: SoundPack; name: string; sub: string }[] = [
  { id: 'soft', name: 'Soft', sub: 'Warm' },
  { id: 'retro', name: 'Retro', sub: '8-bit' },
  { id: 'quiet', name: 'Quiet', sub: 'Subtle' },
];

export const SoundVibrationPage: React.FC = () => {
  const reduced = useAppReducedMotion();
  const soundEnabled = useOroxStore((s) => s.soundEnabled);
  const hapticsEnabled = useOroxStore((s) => s.hapticsEnabled);
  const soundVolume = useOroxStore((s) => s.soundVolume);
  const soundPack = useOroxStore((s) => s.soundPack);
  const quietHoursEnabled = useOroxStore((s) => s.quietHoursEnabled);
  const vibrationStrength = useOroxStore((s) => s.vibrationStrength);
  const reduceMotionOverride = useOroxStore((s) => s.reduceMotionOverride);
  const setSoundConfig = useOroxStore((s) => s.setSoundConfig);
  const setReduceMotionOverride = useOroxStore((s) => s.setReduceMotionOverride);
  const testSoundOrHaptic = useOroxStore((s) => s.testSoundOrHaptic);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const [rippleKey, setRippleKey] = useState<{
    kind: 'tick' | 'purr' | 'buzz';
    id: number;
  } | null>(null);

  const handleTest = (kind: 'tick' | 'purr' | 'buzz') => {
    testSoundOrHaptic(kind);
    setRippleKey({ kind, id: Date.now() });
    setTimeout(() => setRippleKey(null), 650);
  };

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-2 flex items-center gap-3.5">
        <Link
          to="/settings"
          aria-label="Back to Device settings"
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
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Settings</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">
            Sound &amp; vibration
          </h1>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-4 pt-2">
        <section
          aria-label="Master controls"
          className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          <ul className="divide-y divide-white/[0.08]">
            {[
              {
                label: 'Sound effects',
                checked: soundEnabled,
                toggle: () => setSoundConfig({ soundEnabled: !soundEnabled }),
              },
              {
                label: 'Haptic feedback',
                checked: hapticsEnabled,
                toggle: () => setSoundConfig({ hapticsEnabled: !hapticsEnabled }),
              },
              {
                label: 'Reduce motion',
                checked: reduceMotionOverride,
                toggle: () => setReduceMotionOverride(!reduceMotionOverride),
              },
            ].map((row) => (
              <li key={row.label} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <span className="font-sans text-lux-title text-lux-ivory">{row.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={row.checked}
                  aria-label={`Toggle ${row.label}`}
                  onClick={() => {
                    triggerTapFeedback('tick');
                    row.toggle();
                  }}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                    row.checked ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className={`inline-block h-5 w-5 rounded-full ${
                      row.checked ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Volume"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <label
              htmlFor="sound-volume-slider"
              className="font-mono text-lux-label uppercase text-lux-secondary"
            >
              Volume
            </label>
            <span className="font-mono text-lux-label text-lux-gold tabular-nums">
              {soundVolume}%
            </span>
          </div>
          <input
            id="sound-volume-slider"
            type="range"
            min={0}
            max={100}
            value={soundVolume}
            onChange={(e) => setSoundConfig({ soundVolume: Number(e.target.value) })}
            className="lux-slider w-full"
          />
        </section>

        <section aria-label="Sound packs" className="flex flex-col gap-2">
          <span className="font-mono text-lux-label uppercase text-lux-secondary">Sound pack</span>
          <div
            className="grid grid-cols-3 gap-2.5"
            role="radiogroup"
            aria-label="Select sound pack"
          >
            {PACKS.map((p) => {
              const selected = soundPack === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    triggerTapFeedback('tick');
                    setSoundConfig({ soundPack: p.id });
                  }}
                  className={`p-3.5 rounded-card bg-lux-card border ${
                    selected ? 'border-lux-gold' : 'border-white/[0.08] hover:border-white/20'
                  } flex flex-col items-start gap-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold`}
                >
                  <svg
                    className={`w-4 h-4 ${selected ? 'text-lux-gold' : 'text-lux-secondary'}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                  <div>
                    <p className="font-sans text-lux-title text-lux-ivory">{p.name}</p>
                    <p className="font-mono text-lux-label text-lux-secondary mt-0.5">{p.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Quiet hours"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex items-center justify-between gap-3"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-lux-title text-lux-ivory">Quiet hours</span>
            <span className="font-mono text-lux-label text-lux-gold tabular-nums">
              22:30 — 07:30
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={quietHoursEnabled}
            aria-label="Toggle quiet hours"
            onClick={() => {
              triggerTapFeedback('tick');
              setSoundConfig({ quietHoursEnabled: !quietHoursEnabled });
            }}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
              quietHoursEnabled ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
            }`}
          >
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className={`inline-block h-5 w-5 rounded-full ${
                quietHoursEnabled ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
              }`}
            />
          </button>
        </section>

        <section
          aria-label="Vibration strength"
          className="relative overflow-hidden p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex flex-col gap-3.5"
        >
          {rippleKey && !reduced && (
            <motion.span
              key={rippleKey.id}
              initial={{ scale: 0.4, opacity: 0.45 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="pointer-events-none absolute right-12 bottom-6 w-14 h-14 rounded-full border border-lux-gold"
              aria-hidden="true"
            />
          )}

          <div className="flex items-center justify-between">
            <label
              htmlFor="vibration-slider"
              className="font-mono text-lux-label uppercase text-lux-secondary"
            >
              Vibration strength
            </label>
            <span className="font-mono text-lux-label text-lux-gold tabular-nums">
              {vibrationStrength}%
            </span>
          </div>
          <input
            id="vibration-slider"
            type="range"
            min={0}
            max={100}
            value={vibrationStrength}
            onChange={(e) => setSoundConfig({ vibrationStrength: Number(e.target.value) })}
            className="lux-slider w-full"
          />

          <div className="pt-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-lux-label uppercase text-lux-secondary">Test</span>
              {rippleKey && !reduced && (
                <div className="flex items-center gap-0.5 h-3" aria-hidden="true">
                  {[0, 1, 2].map((b) => (
                    <motion.span
                      key={b}
                      animate={{ scaleY: [0.4, 1.2, 0.4] }}
                      transition={{ duration: 0.25, repeat: 2, delay: b * 0.06 }}
                      className="w-0.5 h-3 bg-lux-gold rounded-full"
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {(['tick', 'purr', 'buzz'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTest(t)}
                  className="px-3 py-1.5 rounded-full bg-lux-bg border border-white/[0.08] hover:border-lux-gold font-mono text-lux-label uppercase text-lux-ivory transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
