import React, { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { CountUpNumber, LUX_EASE, LuxCard } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';
import type { RobotMood } from '../types/orox';

const HOME_MOODS: { id: RobotMood; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'happy', label: 'Happy' },
  { id: 'purr', label: 'Purr' },
  { id: 'sleepy', label: 'Sleepy' },
  { id: 'dizzy', label: 'Dizzy' },
  { id: 'grumpy', label: 'Grumpy' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const status = useOroxStore((s) => s.deviceStatus);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const brightness = useOroxStore((s) => s.brightness);
  const displayMode = useOroxStore((s) => s.displayMode);
  const clockStyle = useOroxStore((s) => s.clockStyle);
  const is24Hour = useOroxStore((s) => s.is24Hour);
  const connectionMode = useOroxStore((s) => s.connectionMode);
  const setMood = useOroxStore((s) => s.setMood);
  const idleTimer = useRef<number | null>(null);

  const resetIdleTimer = useCallback(() => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      void setMood('sleepy', 'none');
    }, 9000);
  }, [setMood]);

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [status.mood, resetIdleTimer]);

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-2 flex items-center justify-between gap-3">
        <span className="font-mono text-lux-label uppercase text-lux-ivory">Good morning</span>
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-lux-card/80 backdrop-blur-md border border-white/[0.08] shrink-0 hover:border-lux-gold/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              status.connected ? 'bg-lux-green' : 'bg-lux-red'
            }`}
            aria-hidden="true"
          />
          <span className="font-mono text-lux-label text-lux-secondary">
            {status.connected ? 'Connected via Bluetooth' : 'Reconnecting...'}
          </span>
        </button>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-5 pt-2">
        <section aria-label="ORoX Live Twin" className="flex flex-col items-center">
          <RobotTwin
            mood={status.mood}
            eyeColor={eyeColor}
            brightness={brightness}
            displayMode={displayMode}
            clockStyle={clockStyle}
            is24Hour={is24Hour}
            size="hero"
            interactive
            sharedLayout
            onTap={() => {
              resetIdleTimer();
              void setMood('happy', 'tap');
            }}
            onHold={() => {
              resetIdleTimer();
              void setMood('purr', 'hold');
            }}
            onShake={() => {
              resetIdleTimer();
              void setMood('dizzy', 'tap');
            }}
          />
          <span className="mt-1 font-mono text-lux-label uppercase text-lux-secondary">
            Mood · {status.mood}
          </span>
        </section>

        <section
          aria-label="Mood selector"
          className="flex items-center justify-between gap-1"
          role="group"
        >
          {HOME_MOODS.map((m) => {
            const active = status.mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  resetIdleTimer();
                  void setMood(m.id, 'tap');
                }}
                className={`relative z-10 px-2 py-1.5 rounded-full font-mono text-lux-label shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active
                    ? 'text-lux-ivory'
                    : 'bg-lux-card/80 text-lux-secondary border border-white/[0.08] hover:text-lux-ivory'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="home-mood-chip"
                    transition={{ duration: 0.26, ease: LUX_EASE }}
                    className="absolute inset-0 rounded-full bg-lux-card border border-lux-gold -z-10"
                  />
                )}
                {m.label}
              </button>
            );
          })}
        </section>

        <section aria-label="Desk status and battery" className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 items-stretch">
            <LuxCard
              onClick={() => navigate('/moods/display')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/moods/display');
                }
              }}
              className="cursor-pointer p-4 rounded-card bg-lux-card/85 backdrop-blur-md border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-lux-label uppercase text-lux-secondary">
                  On screen now
                </span>
                <svg
                  className="w-4 h-4 text-lux-secondary shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15.5 14" />
                </svg>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="px-2.5 py-1.5 rounded-lg bg-lux-glass border border-lux-gold/50 text-lux-cream">
                  <span className="font-mono text-lux-label tabular-nums">{timeStr}</span>
                </div>
                <span className="font-sans text-lux-caption text-lux-secondary capitalize">
                  {displayMode}
                </span>
              </div>
            </LuxCard>

            <LuxCard className="p-4 rounded-card bg-lux-card/85 backdrop-blur-md border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lux-label uppercase text-lux-secondary">
                  Weather
                </span>
                <svg
                  className="w-4 h-4 text-lux-gold shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="4" />
                  <line x1="12" y1="20" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                  <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="4" y2="12" />
                  <line x1="20" y1="12" x2="22" y2="12" />
                </svg>
              </div>
              {/* Sample weather data */}
              <div>
                <p className="font-sans text-lux-num text-lux-gold tabular-nums">
                  {connectionMode === 'online' ? <CountUpNumber value={22} suffix="°C" /> : '--'}
                </p>
                <p className="font-sans text-lux-caption text-lux-secondary mt-0.5">
                  {connectionMode === 'online' ? 'Sunny · Clear' : 'Offline mode'}
                </p>
              </div>
            </LuxCard>
          </div>

          <LuxCard className="px-4 py-3 rounded-card bg-lux-card/85 backdrop-blur-md border border-white/[0.08] shadow-[0_10px_28px_rgba(0,0,0,0.4)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <svg
                className="w-4 h-4 text-lux-gold shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="7" width="18" height="10" rx="2.5" />
                <line x1="22" y1="10" x2="22" y2="14" />
                <line x1="6" y1="10.5" x2="6" y2="13.5" />
                <line x1="10" y1="10.5" x2="10" y2="13.5" />
                <line x1="14" y1="10.5" x2="14" y2="13.5" />
              </svg>
              {/* Sample battery telemetry */}
              <div className="flex items-baseline gap-2">
                <CountUpNumber
                  value={status.batteryPercent}
                  suffix="%"
                  className="font-sans text-lux-title text-lux-gold"
                />
                <span className="font-sans text-lux-caption text-lux-secondary tabular-nums">
                  ~<CountUpNumber value={status.batteryHoursRemaining} suffix="h" /> remaining
                </span>
              </div>
            </div>
            <span className="font-mono text-lux-label uppercase text-lux-secondary">
              {status.firmwareVersion}
            </span>
          </LuxCard>
        </section>
      </main>
    </div>
  );
};
