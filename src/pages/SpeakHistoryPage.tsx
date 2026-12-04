import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotTwin } from '../components/RobotTwin';
import { LUX_EASE } from '../components/MotionPrimitives';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';

export const SpeakHistoryPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const reduced = useAppReducedMotion();
  const history = useOroxStore((s) => s.speakHistory);
  const toggleStar = useOroxStore((s) => s.toggleStarMessage);
  const speakText = useOroxStore((s) => s.speakText);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? history.filter((m) => m.text.toLowerCase().includes(q)) : history;
  }, [history, query]);

  const savedCount = history.filter((m) => m.starred).length;

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            to="/speak"
            aria-label="Back to Speak"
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
          </Link>
          <div>
            <p className="font-mono text-lux-label uppercase text-lux-secondary">Speak · Archive</p>
            <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">History</h1>
          </div>
        </div>
        <span className="font-mono text-lux-label uppercase text-lux-gold tabular-nums">
          {savedCount} Saved
        </span>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-5 pt-2">
        <section aria-label="Search history">
          <div className="flex items-center gap-3 px-4 py-3 rounded-full bg-lux-card border border-white/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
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
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label htmlFor="history-search" className="sr-only">
              Search past messages
            </label>
            <input
              id="history-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search spoken messages..."
              className="w-full bg-transparent border-0 p-0 text-lux-ivory font-sans text-lux-body placeholder:text-lux-secondary/60 focus:outline-none caret-lux-gold"
            />
          </div>
        </section>

        {filtered.length > 0 ? (
          <section
            aria-label="Past messages"
            className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            <ul className="divide-y divide-white/[0.08]">
              {filtered.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.06, ease: LUX_EASE }}
                  drag={reduced ? false : 'x'}
                  dragConstraints={{ left: -56, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -36) {
                      triggerTapFeedback('tick');
                      toggleStar(item.id);
                    }
                  }}
                  className="px-5 py-4 flex items-start justify-between gap-4 bg-lux-card"
                >
                  <button
                    type="button"
                    onClick={() => void speakText(item.text)}
                    className="flex flex-col gap-1 text-left flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold rounded"
                  >
                    <p className="font-sans text-lux-body text-lux-ivory">{item.text}</p>
                    <span className="font-mono text-lux-label text-lux-secondary tabular-nums">
                      {item.timestampLabel}
                    </span>
                  </button>
                  <motion.button
                    type="button"
                    whileTap={reduced ? undefined : { scale: 0.85 }}
                    aria-label={item.starred ? 'Saved message' : 'Save message'}
                    aria-pressed={item.starred}
                    onClick={() => {
                      triggerTapFeedback('tick');
                      toggleStar(item.id);
                    }}
                    className={`p-2 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold rounded-full ${
                      item.starred ? 'text-lux-gold' : 'text-lux-secondary hover:text-lux-gold'
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill={item.starred ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </motion.button>
                </motion.li>
              ))}
            </ul>
          </section>
        ) : (
          <section
            aria-label="Empty state"
            className="p-6 rounded-card bg-lux-card/50 border border-dashed border-white/[0.08] flex flex-col items-center text-center gap-3.5"
          >
            <RobotTwin
              mood="sleepy"
              size="compact"
              showWordmark={false}
              showReflection={false}
              ledTone="gold"
            />
            <div className="flex flex-col gap-1">
              <p className="font-mono text-lux-label uppercase text-lux-secondary">Quiet desk</p>
              <p className="font-sans text-lux-caption text-lux-secondary">
                {query
                  ? 'No matching spoken messages.'
                  : 'Older messages clear automatically after 30 days unless starred.'}
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
