import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useOroxStore } from '../store/useOroxStore';

export const ToastBanner: React.FC = () => {
  const toast = useOroxStore((s) => s.activeToast);
  const clearToast = useOroxStore((s) => s.clearToast);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-48px)] max-w-[342px]"
          role="status"
          aria-live="polite"
        >
          <button
            type="button"
            onClick={clearToast}
            className={`w-full px-4 py-3 rounded-full bg-lux-card/95 backdrop-blur-xl border ${
              toast.tone === 'error'
                ? 'border-lux-red/60 text-lux-red'
                : 'border-lux-gold/60 text-lux-ivory'
            } shadow-[0_12px_28px_rgba(0,0,0,0.65)] flex items-center justify-between gap-2 text-left`}
          >
            <span className="font-sans text-lux-caption">{toast.message}</span>
            <span className="font-mono text-lux-micro uppercase text-lux-gold">OK</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
