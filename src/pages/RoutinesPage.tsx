import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { RobotFaceSvg } from '../components/RobotTwin';
import { BottomSheet, LUX_EASE, LuxButton } from '../components/MotionPrimitives';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { RobotMood, RoutineItem } from '../types/orox';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const RoutinesPage: React.FC = () => {
  const reduced = useAppReducedMotion();
  const activeDays = useOroxStore((s) => s.activeDays);
  const routines = useOroxStore((s) => s.routines);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const toggleDay = useOroxStore((s) => s.toggleDay);
  const toggleRoutine = useOroxStore((s) => s.toggleRoutine);
  const addRoutine = useOroxStore((s) => s.addRoutine);
  const updateRoutine = useOroxStore((s) => s.updateRoutine);
  const deleteRoutine = useOroxStore((s) => s.deleteRoutine);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const [editing, setEditing] = useState<RoutineItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formTime, setFormTime] = useState('14:00');
  const [formMood, setFormMood] = useState<RobotMood>('happy');

  const todayKey = new Date().toISOString().slice(0, 10);

  const openCreate = () => {
    setEditing(null);
    setFormTitle('');
    setFormTime('14:00');
    setFormMood('happy');
    setCreating(true);
  };

  const openEdit = (r: RoutineItem) => {
    setCreating(false);
    setEditing(r);
    setFormTitle(r.title);
    setFormTime(r.timeHHMM);
    setFormMood(r.mood);
  };

  const saveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    if (!title) return;
    triggerTapFeedback('success');
    if (editing) {
      updateRoutine(editing.id, {
        title,
        timeHHMM: formTime,
        scheduleLabel: formTime,
        mood: formMood,
      });
      setEditing(null);
    } else {
      addRoutine({
        title,
        timeHHMM: formTime,
        scheduleLabel: formTime,
        enabled: true,
        mood: formMood,
      });
      setCreating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-3 flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Schedule</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Daily rhythm</h1>
        </div>
        <Link
          to="/routines/focus"
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-lux-card border border-white/[0.08] font-mono text-lux-label uppercase text-lux-ivory hover:border-lux-gold/60 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          <svg
            className="w-3.5 h-3.5 text-lux-gold"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15 13.5" />
          </svg>
          <span>Focus</span>
        </Link>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-5 pt-2">
        <section
          aria-label="Weekly schedule"
          className="flex items-center justify-between gap-2"
          role="group"
        >
          {DAY_LABELS.map((day, idx) => {
            const active = activeDays[idx];
            return (
              <motion.button
                key={idx}
                type="button"
                aria-pressed={active}
                whileTap={reduced ? undefined : { scale: 0.92 }}
                onClick={() => {
                  triggerTapFeedback('tick');
                  toggleDay(idx);
                }}
                className={`w-10 h-10 rounded-full font-mono text-lux-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                  active
                    ? 'bg-lux-gold text-lux-on-gold'
                    : 'bg-lux-card text-lux-secondary border border-white/[0.08]'
                }`}
              >
                {day}
              </motion.button>
            );
          })}
        </section>

        {routines.length > 0 ? (
          <section
            aria-label="Routines list"
            className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            <ul className="divide-y divide-white/[0.08]">
              {routines.map((r, idx) => {
                const completedToday = r.lastTriggeredDate === todayKey;
                return (
                  <motion.li
                    key={r.id}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.06, ease: LUX_EASE }}
                    className="px-4 py-4 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="flex items-center gap-3.5 text-left flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold rounded"
                    >
                      <div
                        className={`w-11 h-9 rounded-screen bg-lux-glass border ${
                          r.enabled ? 'border-lux-gold/50' : 'border-white/[0.12]'
                        } flex items-center justify-center shrink-0 p-1`}
                      >
                        <RobotFaceSvg
                          mood={r.mood}
                          color={eyeColor}
                          reducedMotion={reduced}
                          className="w-8 h-6"
                        />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-sans text-lux-title text-lux-ivory">{r.title}</span>
                          {completedToday && (
                            <motion.svg
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="w-3.5 h-3.5 text-lux-gold"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-label="Completed today"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </motion.svg>
                          )}
                        </div>
                        <span className="font-mono text-lux-label text-lux-secondary tabular-nums">
                          {r.scheduleLabel}
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.enabled}
                      aria-label={`Toggle ${r.title}`}
                      onClick={() => {
                        triggerTapFeedback('tick');
                        toggleRoutine(r.id);
                      }}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                        r.enabled ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className={`inline-block h-5 w-5 rounded-full ${
                          r.enabled ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
                        }`}
                      />
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        ) : (
          <div className="p-6 rounded-card bg-lux-card/60 border border-dashed border-white/[0.08] text-center">
            <p className="font-mono text-lux-label uppercase text-lux-secondary">No routines yet</p>
          </div>
        )}

        <section aria-label="Add routine action">
          <LuxButton
            type="button"
            sweep
            onClick={openCreate}
            className="h-btn w-full px-6 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta inline-flex items-center justify-center gap-2 shadow-[0_14px_34px_-8px_rgba(201,169,106,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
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
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add routine</span>
          </LuxButton>
        </section>
      </main>

      <BottomSheet
        open={creating || Boolean(editing)}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        ariaLabel={editing ? 'Edit routine' : 'New routine'}
      >
        <form onSubmit={saveForm} className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-lux-label uppercase text-lux-gold">
              {editing ? 'Edit routine' : 'New routine'}
            </span>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  deleteRoutine(editing.id);
                  setEditing(null);
                }}
                className="font-mono text-lux-label uppercase text-lux-red"
              >
                Delete
              </button>
            )}
          </div>
          <input
            type="text"
            required
            placeholder="Routine title..."
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-lux-bg border border-white/[0.08] text-lux-ivory text-lux-body focus:outline-none focus:border-lux-gold"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={formTime}
              onChange={(e) => setFormTime(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-lux-bg border border-white/[0.08] text-lux-ivory font-mono text-lux-label focus:outline-none"
            />
            <select
              value={formMood}
              onChange={(e) => setFormMood(e.target.value as RobotMood)}
              className="px-3 py-2.5 rounded-xl bg-lux-bg border border-white/[0.08] text-lux-ivory font-mono text-lux-label focus:outline-none"
            >
              <option value="happy">Happy</option>
              <option value="purr">Purr</option>
              <option value="cool">Cool</option>
              <option value="wink">Wink</option>
            </select>
          </div>
          <div className="flex gap-2 pt-1">
            <LuxButton
              type="submit"
              sweep
              soundOnTap={false}
              className="flex-1 py-2.5 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta"
            >
              Save
            </LuxButton>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="px-4 py-2.5 rounded-full bg-lux-bg border border-white/[0.08] font-mono text-lux-label uppercase text-lux-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
};
