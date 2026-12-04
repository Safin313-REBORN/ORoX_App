import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { BottomSheet, CountUpNumber, LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useOroxStore } from '../store/useOroxStore';

export const DeviceSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const status = useOroxStore((s) => s.deviceStatus);
  const deviceName = useOroxStore((s) => s.deviceName);
  const wifiNetwork = useOroxStore((s) => s.wifiNetwork);
  const connectionMode = useOroxStore((s) => s.connectionMode);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const setConnectionMode = useOroxStore((s) => s.setConnectionMode);
  const setWifiNetwork = useOroxStore((s) => s.setWifiNetwork);
  const runFirmwareUpdate = useOroxStore((s) => s.runFirmwareUpdate);
  const restartDevice = useOroxStore((s) => s.restartDevice);
  const factoryResetAll = useOroxStore((s) => s.factoryResetAll);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const [confirmReset, setConfirmReset] = useState(false);

  const capabilities =
    connectionMode === 'online'
      ? ['Live weather, time sync, and cloud phrases', 'Automatic firmware updates and backup']
      : ['Local Bluetooth moods, speech, and timers', 'Zero Wi-Fi traffic; weather & sync paused'];

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-1 flex items-center justify-between gap-3">
        <span className="font-mono text-lux-label uppercase text-lux-secondary">Device</span>
        <span className="font-mono text-lux-label uppercase text-lux-gold">
          {status.connected ? 'Paired' : 'Reconnecting'}
        </span>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-4 pt-1">
        <section aria-label="ORoX Device Overview" className="flex flex-col items-center">
          <RobotTwin
            mood={status.mood}
            eyeColor={eyeColor}
            size="compact"
            sharedLayout
            ledTone="gold"
          />
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-1">{deviceName}</h1>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label text-lux-secondary">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  status.connected ? 'bg-lux-green' : 'bg-lux-red'
                }`}
              />
              Bluetooth
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label text-lux-secondary">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  connectionMode === 'online' ? 'bg-lux-green' : 'bg-lux-secondary'
                }`}
              />
              {connectionMode === 'online' ? 'Wi-Fi' : 'Offline'}
            </span>
            {/* Sample battery telemetry */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label text-lux-gold tabular-nums">
              <CountUpNumber value={status.batteryPercent} suffix="%" /> ·{' '}
              {status.batteryHoursRemaining}h
            </span>
          </div>
        </section>

        <section
          aria-label="Operating mode"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex flex-col gap-3"
        >
          <div
            role="tablist"
            aria-label="Connection mode"
            className="grid grid-cols-2 p-1 rounded-full bg-lux-bg border border-white/[0.08]"
          >
            {(['online', 'offline'] as const).map((m) => {
              const active = connectionMode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerTapFeedback('tick');
                    setConnectionMode(m);
                  }}
                  className={`relative z-10 py-2 rounded-full font-mono text-lux-label uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                    active ? 'text-lux-on-gold' : 'text-lux-secondary hover:text-lux-ivory'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="device-mode-pill"
                      transition={{ duration: 0.25, ease: LUX_EASE }}
                      className="absolute inset-0 rounded-full bg-lux-gold -z-10"
                    />
                  )}
                  {m}
                </button>
              );
            })}
          </div>

          <ul className="flex flex-col gap-1.5 pt-0.5">
            {capabilities.map((item, idx) => (
              <li
                key={item}
                className={`flex items-center gap-2 font-sans text-lux-caption ${
                  idx === 0 ? 'text-lux-ivory' : 'text-lux-secondary'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-lux-gold shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Preferences"
          className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          <ul className="divide-y divide-white/[0.08]">
            <li>
              <Link
                to="/moods/display"
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-ivory">1.3&quot; Display</span>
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
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </Link>
            </li>
            <li>
              <Link
                to="/settings/sound"
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-ivory">
                  Sound &amp; vibration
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
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </Link>
            </li>
            <li>
              <Link
                to="/settings/account"
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-ivory">
                  Account &amp; privacy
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
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </Link>
            </li>
            <li>
              <PWAInstallButton variant="row" />
            </li>
          </ul>
        </section>

        <section
          aria-label="Device controls"
          className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          <ul className="divide-y divide-white/[0.08]">
            <li>
              <button
                type="button"
                disabled={connectionMode === 'offline'}
                onClick={() => {
                  triggerTapFeedback('tick');
                  setWifiNetwork(wifiNetwork === 'Studio-5G' ? 'Atelier-Guest' : 'Studio-5G');
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans text-lux-title text-lux-ivory">Wi-Fi network</span>
                  <span className="font-mono text-lux-label text-lux-secondary">
                    {connectionMode === 'online' ? wifiNetwork : 'Disabled in Offline mode'}
                  </span>
                </div>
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
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </button>
            </li>

            <li className="px-4 py-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans text-lux-title text-lux-ivory">Firmware update</span>
                  {/* Sample firmware version */}
                  <span className="font-mono text-lux-label text-lux-secondary tabular-nums">
                    {status.firmwareVersion}
                    {status.availableFirmware
                      ? ` · ${status.availableFirmware} ready`
                      : ' · Up to date'}
                  </span>
                </div>
                {status.availableFirmware && (
                  <LuxButton
                    type="button"
                    sweep
                    disabled={connectionMode === 'offline' || status.updatingFirmware}
                    onClick={() => void runFirmwareUpdate()}
                    className="px-3.5 py-1.5 rounded-full bg-lux-gold text-lux-on-gold font-mono text-lux-label uppercase shadow-[0_4px_14px_rgba(201,169,106,0.3)] shrink-0 disabled:opacity-45"
                  >
                    {status.updatingFirmware ? 'Updating...' : 'Update'}
                  </LuxButton>
                )}
              </div>
              {status.updatingFirmware && (
                <div className="w-full h-[2px] rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.75, ease: LUX_EASE }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full bg-lux-gold"
                  />
                </div>
              )}
            </li>

            <li>
              <button
                type="button"
                disabled={status.restarting}
                onClick={() => {
                  triggerTapFeedback('tick');
                  void restartDevice();
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-ivory">
                  {status.restarting ? 'Restarting ORoX...' : 'Restart'}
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
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <polyline points="3 3 3 8 8 8" />
                </svg>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-red">Factory reset</span>
                <svg
                  className="w-4 h-4 text-lux-red shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </button>
            </li>
          </ul>
        </section>
      </main>

      <BottomSheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        ariaLabel="Confirm factory reset"
      >
        <div className="flex flex-col gap-3">
          <p className="font-mono text-lux-label uppercase text-lux-red">Factory reset</p>
          <p className="font-sans text-lux-body text-lux-ivory">
            Erase saved Wi-Fi, phrases, and routines on this device?
          </p>
          <div className="flex gap-2 pt-2">
            <LuxButton
              type="button"
              onClick={async () => {
                await factoryResetAll();
                setConfirmReset(false);
                navigate('/welcome');
              }}
              className="flex-1 py-3 rounded-full bg-lux-red text-lux-bg font-sans text-lux-cta"
            >
              Reset ORoX
            </LuxButton>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-5 py-3 rounded-full bg-lux-bg border border-white/[0.08] font-mono text-lux-label uppercase text-lux-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
