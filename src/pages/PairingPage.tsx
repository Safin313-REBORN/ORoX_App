import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { activeDeviceService, WebBluetoothDevice, useDeviceAdapter } from '../services/device';
import { useOroxStore } from '../store/useOroxStore';

export const PairingPage: React.FC = () => {
  const navigate = useNavigate();
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);
  const [scanning, setScanning] = useState(false);
  const [pairing, setPairing] = useState(false);
  const [pairedPulse, setPairedPulse] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePair = async () => {
    setPairing(true);
    setErrorMsg(null);
    try {
      await activeDeviceService.connect('ORoX-3F2A');
      setPairedPulse(true);
      triggerTapFeedback('success');
      setTimeout(() => navigate('/name-wifi'), 320);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to pair');
      setPairing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-12 pb-10">
      <header className="flex items-center justify-between">
        <LuxButton
          type="button"
          onClick={() => navigate('/welcome')}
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
          02 / 03
        </span>
      </header>

      <main className="flex-1 flex flex-col justify-between py-6 gap-6">
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">
            Bluetooth discovery
          </p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-1">
            {scanning ? 'Scanning nearby...' : 'Searching nearby.'}
          </h1>
        </div>

        <div className="flex flex-col items-center">
          <RobotTwin
            mood={pairedPulse ? 'happy' : 'idle'}
            size="compact"
            showPairingRings
            showWordmark
            showReflection
          />
        </div>

        <section aria-label="Nearby devices" className="flex flex-col gap-2">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.15, ease: LUX_EASE }}
            className={`rounded-card bg-lux-card border p-4 flex items-center justify-between gap-3 transition-shadow ${
              pairedPulse
                ? 'border-lux-green shadow-[0_0_24px_rgba(74,222,128,0.22)]'
                : 'border-lux-gold/70'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-lux-bg border border-white/[0.08] flex items-center justify-center text-lux-gold shrink-0">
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
                  <polyline points="6.5 6.5 17.5 17.5 12 22 12 2 17.5 6.5 6.5 17.5" />
                </svg>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-lux-title text-lux-ivory">ORoX-3F2A</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-lux-label text-lux-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-lux-green" />
                  {pairedPulse ? 'Paired' : 'Ready to pair'}
                </span>
              </div>
            </div>
            <span className="font-mono text-lux-label uppercase text-lux-gold">Selected</span>
          </motion.div>

          {WebBluetoothDevice.isSupported() && (
            <button
              type="button"
              onClick={() => {
                useDeviceAdapter('bluetooth');
                void handlePair();
              }}
              className="font-mono text-lux-micro uppercase text-lux-secondary hover:text-lux-gold text-center pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold rounded"
            >
              Or pair real Bluetooth hardware
            </button>
          )}
          {errorMsg && (
            <p className="font-sans text-lux-caption text-lux-red text-center">{errorMsg}</p>
          )}
        </section>
      </main>

      <footer className="flex flex-col gap-3">
        <LuxButton
          type="button"
          sweep
          disabled={pairing}
          onClick={() => void handlePair()}
          className="h-btn w-full px-6 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(201,169,106,0.22)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          <span>{pairing ? 'Pairing...' : 'Pair ORoX-3F2A'}</span>
        </LuxButton>
        <button
          type="button"
          onClick={() => {
            setScanning(true);
            setTimeout(() => setScanning(false), 900);
          }}
          className="h-11 w-full rounded-full font-mono text-lux-label uppercase text-lux-secondary hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          Scan again
        </button>
      </footer>
    </div>
  );
};
