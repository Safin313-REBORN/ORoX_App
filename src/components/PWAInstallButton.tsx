import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BottomSheet, LuxButton } from './MotionPrimitives';

export const PWAInstallButton: React.FC<{ variant?: 'row' | 'pill' }> = ({ variant = 'row' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (!isInstallable && !isIOS) return null;

  if (variant === 'pill') {
    return (
      <>
        <LuxButton
          type="button"
          onClick={() => {
            if (isInstallable) void install();
            else setShowIOSGuide(true);
          }}
          className="px-3 py-1.5 rounded-full bg-lux-card border border-white/[0.08] hover:border-lux-gold/60 font-mono text-lux-label uppercase text-lux-gold transition-colors"
        >
          Install app
        </LuxButton>

        <BottomSheet
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          ariaLabel="Install ORoX on iOS"
        >
          <div className="flex flex-col gap-3">
            <p className="font-mono text-lux-label uppercase text-lux-gold">Install ORoX</p>
            <p className="font-sans text-lux-body text-lux-ivory">
              Tap the <strong className="text-lux-gold">Share</strong> button in Safari, then choose{' '}
              <strong className="text-lux-gold">Add to Home Screen</strong>.
            </p>
            <LuxButton
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-full bg-lux-bg border border-white/[0.08] font-mono text-lux-label uppercase text-lux-secondary"
            >
              Close
            </LuxButton>
          </div>
        </BottomSheet>
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) void install();
          else setShowIOSGuide(true);
        }}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex flex-col gap-0.5">
          <span className="font-sans text-lux-title text-lux-ivory">Install ORoX app</span>
          <span className="font-mono text-lux-label text-lux-secondary">
            {isIOS ? 'Add to Home Screen in Safari' : 'Add to home screen for offline use'}
          </span>
        </div>
        <span className="px-3 py-1 rounded-full bg-lux-gold text-lux-on-gold font-mono text-lux-label uppercase shrink-0">
          Install
        </span>
      </button>

      <BottomSheet
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        ariaLabel="Install ORoX on iOS"
      >
        <div className="flex flex-col gap-3">
          <p className="font-mono text-lux-label uppercase text-lux-gold">Install on iPhone / iPad</p>
          <p className="font-sans text-lux-body text-lux-ivory">
            1. Tap the <strong className="text-lux-gold">Share</strong> icon in Safari.<br />
            2. Scroll down and tap <strong className="text-lux-gold">Add to Home Screen</strong>.
          </p>
          <LuxButton
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full py-2.5 rounded-full bg-lux-bg border border-white/[0.08] font-mono text-lux-label uppercase text-lux-secondary"
          >
            Close
          </LuxButton>
        </div>
      </BottomSheet>
    </>
  );
};
