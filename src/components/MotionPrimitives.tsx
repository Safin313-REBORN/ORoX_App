import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';

export const LUX_EASE = [0.22, 1, 0.36, 1] as const;

interface LuxButtonProps extends HTMLMotionProps<'button'> {
  sweep?: boolean;
  soundOnTap?: boolean;
}

export const LuxButton: React.FC<LuxButtonProps> = ({
  sweep = false,
  soundOnTap = true,
  className = '',
  onClick,
  children,
  ...rest
}) => {
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);
  const reduced = useAppReducedMotion();

  return (
    <motion.button
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      onClick={(e) => {
        if (soundOnTap) triggerTapFeedback('tick');
        onClick?.(e);
      }}
      className={`relative overflow-hidden ${sweep && !reduced ? 'lux-sweep' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
};

export const LuxCard: React.FC<HTMLMotionProps<'div'>> = ({
  className = '',
  children,
  ...rest
}) => {
  const reduced = useAppReducedMotion();
  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -2 }}
      transition={{ duration: 0.22, ease: LUX_EASE }}
      className={`transition-colors hover:border-lux-gold/30 ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

export const CountUpNumber: React.FC<{
  value: number;
  suffix?: string;
  decimals?: number;
  className?: string;
}> = ({ value, suffix = '', decimals = 0, className = '' }) => {
  const reduced = useAppReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const prevRef = useRef(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const startVal = prevRef.current;
    const startTime = performance.now();
    const duration = 520;
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (value - startVal) * eased;
      setDisplay(next);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        prevRef.current = value;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);

  return (
    <span className={`tabular-nums ${className}`}>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const SkeletonShimmer: React.FC<{ className?: string }> = ({
  className = 'h-4 w-24 rounded-full',
}) => <div className={`skeleton-line ${className}`} aria-hidden="true" />;

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}> = ({ open, onClose, ariaLabel, children }) => {
  const reduced = useAppReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm px-4 pb-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { y: 48, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: 48, opacity: 0 }}
            transition={
              reduced
                ? { duration: 0.18 }
                : { type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }
            }
            drag={reduced ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 120 }}
            dragElastic={{ top: 0.08, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 70) onClose();
            }}
            className="w-full max-w-[362px] rounded-shell bg-lux-card border border-white/[0.1] p-5 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
          >
            <div className="w-9 h-1 rounded-full bg-white/15 mx-auto mb-4" aria-hidden="true" />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
