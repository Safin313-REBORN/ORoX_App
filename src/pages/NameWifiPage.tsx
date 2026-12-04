import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';
import type { ConnectionMode } from '../types/orox';

const MOCK_NETWORKS = [
  { ssid: 'Studio-5G', open: false },
  { ssid: 'Atelier-Guest', open: false },
];

export const NameWifiPage: React.FC = () => {
  const navigate = useNavigate();
  const completeOnboarding = useOroxStore((s) => s.completeOnboarding);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);
  const [name, setName] = useState('ORoX Studio');
  const [ssid, setSsid] = useState('Studio-5G');
  const [password, setPassword] = useState('••••••••••••');
  const [mode, setMode] = useState<ConnectionMode>('online');

  const finish = (selectedMode: ConnectionMode = mode) => {
    triggerTapFeedback('success');
    completeOnboarding({
      deviceName: name.trim() || 'ORoX Studio',
      wifiNetwork: selectedMode === 'online' ? ssid : 'Offline only',
      connectionMode: selectedMode,
    });
    navigate('/home');
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-12 pb-10">
      <header className="flex items-center justify-between">
        <LuxButton
          type="button"
          onClick={() => navigate('/pairing')}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-lux-card border border-white/[0.08] inline-flex items-center justify-center text-lux-ivory hover:border-lux-gold/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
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
        </LuxButton>
        <span className="font-mono text-lux-label uppercase text-lux-secondary tabular-nums">
          03 / 03
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-5 pt-6">
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Personalize</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-1">Name &amp; Wi-Fi.</h1>
        </div>

        <section
          aria-label="Robot name"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] flex flex-col gap-2"
        >
          <label htmlFor="orox-name" className="font-mono text-lux-label uppercase text-lux-secondary">
            Desk name
          </label>
          <input
            id="orox-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent border-0 p-0 font-serif text-lux-serif text-lux-ivory focus:outline-none caret-lux-gold"
          />
        </section>

        <section
          aria-label="Operating mode"
          className="grid grid-cols-2 p-1 rounded-full bg-lux-card border border-white/[0.08]"
        >
          {(['online', 'offline'] as ConnectionMode[]).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  triggerTapFeedback('tick');
                  setMode(m);
                }}
                className={`relative z-10 py-2.5 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active ? 'text-lux-on-gold' : 'text-lux-secondary hover:text-lux-ivory'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-mode-pill"
                    transition={{ duration: 0.25, ease: LUX_EASE }}
                    className="absolute inset-0 rounded-full bg-lux-gold -z-10"
                  />
                )}
                {m}
              </button>
            );
          })}
        </section>

        {mode === 'online' && (
          <>
            <section aria-label="Wi-Fi network" className="flex flex-col gap-2">
              <span className="font-mono text-lux-label uppercase text-lux-secondary">
                Select Wi-Fi
              </span>
              <div className="rounded-card bg-lux-card border border-white/[0.08] overflow-hidden">
                <ul className="divide-y divide-white/[0.08]">
                  {MOCK_NETWORKS.map((net, idx) => {
                    const selected = ssid === net.ssid;
                    return (
                      <motion.li
                        key={net.ssid}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: idx * 0.06, ease: LUX_EASE }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            triggerTapFeedback('tick');
                            setSsid(net.ssid);
                          }}
                          className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                            selected ? 'bg-lux-gold/[0.06]' : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <svg
                              className={`w-4 h-4 shrink-0 ${
                                selected ? 'text-lux-gold' : 'text-lux-secondary'
                              }`}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                              <line x1="12" y1="20" x2="12.01" y2="20" />
                            </svg>
                            <span
                              className={`font-sans text-lux-title ${
                                selected ? 'text-lux-ivory' : 'text-lux-secondary'
                              }`}
                            >
                              {net.ssid}
                            </span>
                          </div>
                          {selected && (
                            <motion.svg
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="w-4 h-4 text-lux-gold shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </motion.svg>
                          )}
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </section>

            <section
              aria-label="Wi-Fi password"
              className="p-4 rounded-card bg-lux-card border border-white/[0.08] flex flex-col gap-2"
            >
              <label
                htmlFor="wifi-pass"
                className="font-mono text-lux-label uppercase text-lux-secondary"
              >
                Password
              </label>
              <input
                id="wifi-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 p-0 font-sans text-lux-body text-lux-ivory focus:outline-none caret-lux-gold"
              />
            </section>
          </>
        )}
      </main>

      <footer className="flex flex-col gap-3 pt-4">
        <LuxButton
          type="button"
          sweep
          onClick={() => finish(mode)}
          className="h-btn w-full px-6 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(201,169,106,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          <span>Finish setup</span>
        </LuxButton>
        <button
          type="button"
          onClick={() => finish('offline')}
          className="h-11 w-full rounded-full font-mono text-lux-label uppercase text-lux-secondary hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          Skip Wi-Fi for now
        </button>
      </footer>
    </div>
  );
};
