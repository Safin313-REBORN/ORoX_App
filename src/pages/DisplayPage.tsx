import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { LUX_EASE } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';
import type { ClockStyle, DisplayMode } from '../types/orox';

const EYE_SWATCHES = [
  { label: 'Cream', hex: '#F6EFD9' },
  { label: 'Mint', hex: '#A7F3D0' },
  { label: 'Blue', hex: '#93C5FD' },
  { label: 'Amber', hex: '#FCD34D' },
];

export const DisplayPage: React.FC = () => {
  const navigate = useNavigate();
  const mood = useOroxStore((s) => s.deviceStatus.mood);
  const displayMode = useOroxStore((s) => s.displayMode);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const brightness = useOroxStore((s) => s.brightness);
  const clockStyle = useOroxStore((s) => s.clockStyle);
  const is24Hour = useOroxStore((s) => s.is24Hour);
  const topBarMode = useOroxStore((s) => s.topBarMode);
  const setDisplayConfig = useOroxStore((s) => s.setDisplayConfig);
  const setTopBarMode = useOroxStore((s) => s.setTopBarMode);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-3 pb-3 flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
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
        </button>
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">1.3&quot; OLED</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Display</h1>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-4 pt-1">
        <section aria-label="Display preview" className="flex flex-col items-center">
          <RobotTwin
            mood={mood}
            eyeColor={eyeColor}
            brightness={brightness}
            displayMode={displayMode}
            clockStyle={clockStyle}
            is24Hour={is24Hour}
            size="medium"
            sharedLayout
            ledTone="gold"
            showReflection={false}
          />
        </section>

        <section
          aria-label="Display mode"
          className="grid grid-cols-3 gap-1 p-1 rounded-full bg-lux-card border border-white/[0.08]"
        >
          {(['face', 'clock', 'weather'] as DisplayMode[]).map((mode) => {
            const active = displayMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerTapFeedback('tick');
                  setDisplayConfig({ displayMode: mode });
                }}
                className={`relative z-10 py-2 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active ? 'text-lux-on-gold' : 'text-lux-secondary hover:text-lux-ivory'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="display-mode-pill"
                    transition={{ duration: 0.24, ease: LUX_EASE }}
                    className="absolute inset-0 rounded-full bg-lux-gold -z-10"
                  />
                )}
                {mode}
              </button>
            );
          })}
        </section>

        <section
          aria-label="Eye colour and brightness"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-lux-label uppercase text-lux-secondary">
              Eye colour
            </span>
            <div className="flex items-center gap-2.5" role="group" aria-label="Eye colour swatches">
              {EYE_SWATCHES.map((sw) => {
                const selected = eyeColor === sw.hex;
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    aria-label={sw.label}
                    aria-pressed={selected}
                    onClick={() => {
                      triggerTapFeedback('tick');
                      setDisplayConfig({ eyeColor: sw.hex });
                    }}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-6 h-6 rounded-full transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                      selected ? 'ring-2 ring-lux-gold ring-offset-2 ring-offset-lux-card' : ''
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="brightness-slider"
                className="font-mono text-lux-label uppercase text-lux-secondary"
              >
                Brightness
              </label>
              <span className="font-mono text-lux-label text-lux-gold tabular-nums">
                {brightness}%
              </span>
            </div>
            <input
              id="brightness-slider"
              type="range"
              min={20}
              max={100}
              value={brightness}
              onChange={(e) => setDisplayConfig({ brightness: Number(e.target.value) })}
              className="lux-slider w-full"
            />
          </div>
        </section>

        <section
          aria-label="Clock format"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-lux-label uppercase text-lux-secondary">
              Clock style
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['minimal', 'mono', 'split'] as ClockStyle[]).map((style) => {
                const active = clockStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      triggerTapFeedback('tick');
                      setDisplayConfig({ clockStyle: style });
                    }}
                    className={`relative z-10 py-2 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                      active
                        ? 'text-lux-ivory'
                        : 'bg-lux-bg text-lux-secondary border border-white/[0.08]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="clock-style-pill"
                        transition={{ duration: 0.24, ease: LUX_EASE }}
                        className="absolute inset-0 rounded-full bg-lux-bg border border-lux-gold -z-10"
                      />
                    )}
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
            <span className="font-sans text-lux-title text-lux-ivory">24-hour time</span>
            <button
              type="button"
              role="switch"
              aria-checked={is24Hour}
              aria-label="24-hour time"
              onClick={() => {
                triggerTapFeedback('tick');
                setDisplayConfig({ is24Hour: !is24Hour });
              }}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                is24Hour ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className={`inline-block h-5 w-5 rounded-full ${
                  is24Hour ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
                }`}
              />
            </button>
          </div>
          <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2.5">
            <span className="font-mono text-lux-label uppercase text-lux-secondary">
              Status bar layout
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'auto', label: 'Auto' },
                  { id: 'split', label: 'Split' },
                  { id: 'right', label: 'Right' },
                ] as const
              ).map((opt) => {
                const active = topBarMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      triggerTapFeedback('tick');
                      setTopBarMode(opt.id);
                    }}
                    className={`relative z-10 py-2 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                      active
                        ? 'text-lux-ivory'
                        : 'bg-lux-bg text-lux-secondary border border-white/[0.08]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="topbar-mode-pill"
                        transition={{ duration: 0.2, ease: LUX_EASE }}
                        className="absolute inset-0 rounded-full bg-lux-bg border border-lux-gold -z-10"
                      />
                    )}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
