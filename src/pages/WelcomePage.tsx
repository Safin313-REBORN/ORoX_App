import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const completeOnboarding = useOroxStore((s) => s.completeOnboarding);

  const enterDemo = () => {
    completeOnboarding({
      demo: true,
      deviceName: 'ORoX Studio',
      wifiNetwork: 'Studio-5G',
      connectionMode: 'online',
    });
    navigate('/home');
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-12 pb-10">
      <header className="flex items-center justify-between">
        <span className="font-mono text-lux-label uppercase text-lux-secondary">
          Desk Companion
        </span>
        <span className="font-mono text-lux-label uppercase text-lux-secondary tabular-nums">
          01 / 03
        </span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-8 py-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: LUX_EASE }}
          className="w-full flex justify-center"
        >
          <RobotTwin mood="happy" size="hero" showWordmark showReflection />
        </motion.div>

        <div className="text-center flex flex-col gap-3 max-w-[300px]">
          <h1 className="font-serif text-lux-hero text-lux-ivory text-balance">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: LUX_EASE }}
              className="inline-block"
            >
              Your
            </motion.span>{' '}
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22, ease: LUX_EASE }}
              className="inline-block"
            >
              desk,
            </motion.span>{' '}
            <motion.em
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.34, ease: LUX_EASE }}
              className="relative inline-block italic text-lux-gold overflow-hidden"
            >
              <span className="relative z-10">alive.</span>
              <motion.span
                initial={{ x: '-120%' }}
                animate={{ x: '160%' }}
                transition={{ duration: 0.9, delay: 0.65, ease: LUX_EASE }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-lux-cream/60 to-transparent skew-x-[-18deg]"
                aria-hidden="true"
              />
            </motion.em>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.44, ease: LUX_EASE }}
            className="font-sans text-lux-body text-lux-secondary"
          >
            Expressive moods, spoken reminders, and calm focus rhythms—crafted for your desk.
          </motion.p>
        </div>
      </main>

      <footer className="flex flex-col gap-2.5">
        <LuxButton
          type="button"
          sweep
          onClick={() => navigate('/pairing')}
          className="h-btn w-full px-6 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(201,169,106,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold focus-visible:ring-offset-2 focus-visible:ring-offset-lux-bg"
        >
          <span>Get started</span>
          <svg
            className="w-4 h-4 shrink-0"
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
        </LuxButton>

        <LuxButton
          type="button"
          onClick={enterDemo}
          className="h-11 w-full rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label uppercase text-lux-ivory hover:border-lux-gold/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          Demo mode
        </LuxButton>

        <button
          type="button"
          onClick={enterDemo}
          className="h-10 w-full rounded-full font-mono text-lux-label uppercase text-lux-secondary hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          Already paired? Sign in
        </button>
      </footer>
    </div>
  );
};
