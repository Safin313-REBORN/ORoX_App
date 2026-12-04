import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { PhoneFrame } from './components/PhoneFrame';
import { BottomNav } from './components/BottomNav';
import { ToastBanner } from './components/ToastBanner';
import { RoutineScheduler } from './components/RoutineScheduler';
import { AmbientBackground } from './components/AmbientBackground';
import { OroxLogo } from './components/OroxLogo';
import { LUX_EASE } from './components/MotionPrimitives';
import { useAppReducedMotion } from './hooks/useAppReducedMotion';
import { activeDeviceService } from './services/device';
import { useOroxStore } from './store/useOroxStore';

import { WelcomePage } from './pages/WelcomePage';
import { PairingPage } from './pages/PairingPage';
import { NameWifiPage } from './pages/NameWifiPage';
import { HomePage } from './pages/HomePage';
import { SpeakPage } from './pages/SpeakPage';
import { SpeakHistoryPage } from './pages/SpeakHistoryPage';
import { MoodsLibraryPage } from './pages/MoodsLibraryPage';
import { MoodsReactionsPage } from './pages/MoodsReactionsPage';
import { DisplayPage } from './pages/DisplayPage';
import { RoutinesPage } from './pages/RoutinesPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { DeviceSettingsPage } from './pages/DeviceSettingsPage';
import { SoundVibrationPage } from './pages/SoundVibrationPage';
import { AccountPrivacyPage } from './pages/AccountPrivacyPage';

const ONBOARDING_ROUTES = ['/welcome', '/pairing', '/name-wifi'];
const SUBSCREEN_ROUTES = [
  '/speak/history',
  '/moods/reactions',
  '/moods/display',
  '/routines/focus',
  '/settings/sound',
  '/settings/account',
];

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const onboardingComplete = useOroxStore((s) => s.onboardingComplete);
  const reduced = useAppReducedMotion();
  const isSubscreen = SUBSCREEN_ROUTES.includes(location.pathname);

  const variants = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : isSubscreen
    ? {
        initial: { opacity: 0, x: 28 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -12 },
      }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overflow-x-clip flex flex-col relative z-10">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration: 0.32, ease: LUX_EASE }}
          className="flex-1 flex flex-col"
        >
          <Routes location={location}>
            <Route
              path="/"
              element={<Navigate to={onboardingComplete ? '/home' : '/welcome'} replace />}
            />
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/pairing" element={<PairingPage />} />
            <Route path="/name-wifi" element={<NameWifiPage />} />

            <Route path="/home" element={<HomePage />} />
            <Route path="/speak" element={<SpeakPage />} />
            <Route path="/speak/history" element={<SpeakHistoryPage />} />
            <Route path="/moods" element={<MoodsLibraryPage />} />
            <Route path="/moods/reactions" element={<MoodsReactionsPage />} />
            <Route path="/moods/display" element={<DisplayPage />} />
            <Route path="/routines" element={<RoutinesPage />} />
            <Route path="/routines/focus" element={<FocusTimerPage />} />
            <Route path="/settings" element={<DeviceSettingsPage />} />
            <Route path="/settings/sound" element={<SoundVibrationPage />} />
            <Route path="/settings/account" element={<AccountPrivacyPage />} />

            <Route
              path="*"
              element={<Navigate to={onboardingComplete ? '/home' : '/welcome'} replace />}
            />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const OfflineConnectivityNotice: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative z-30 mx-6 mt-11 px-3 py-1.5 rounded-full bg-lux-card/90 border border-lux-gold/40 text-center font-mono text-lux-micro uppercase text-lux-gold"
    >
      Offline mode · Cached locally
    </div>
  );
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const mood = useOroxStore((s) => s.deviceStatus.mood);
  const reduceMotionOverride = useOroxStore((s) => s.reduceMotionOverride);
  const setDeviceStatus = useOroxStore((s) => s.setDeviceStatus);

  useEffect(() => {
    return activeDeviceService.onStatus((status) => {
      setDeviceStatus(status);
    });
  }, [setDeviceStatus]);

  const showNav = !ONBOARDING_ROUTES.includes(pathname);

  return (
    <MotionConfig reducedMotion={reduceMotionOverride ? 'always' : 'user'}>
      <PhoneFrame>
        <AmbientBackground mood={mood} />
        <OroxLogo />
        <RoutineScheduler />
        <OfflineConnectivityNotice />
        <LayoutGroup>
          <AnimatedRoutes />
          <ToastBanner />
          {showNav && <BottomNav />}
        </LayoutGroup>
      </PhoneFrame>
    </MotionConfig>
  );
};

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell />
    </BrowserRouter>
  );
}
