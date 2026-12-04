import React, { useEffect } from 'react';
import { useOroxStore } from '../store/useOroxStore';

export const RoutineScheduler: React.FC = () => {
  const routines = useOroxStore((s) => s.routines);
  const activeDays = useOroxStore((s) => s.activeDays);
  const updateRoutine = useOroxStore((s) => s.updateRoutine);
  const setMood = useOroxStore((s) => s.setMood);
  const showToast = useOroxStore((s) => s.showToast);

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const dayIdx = (now.getDay() + 6) % 7;
      if (!activeDays[dayIdx]) return;
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const todayKey = now.toISOString().slice(0, 10);

      routines.forEach((r) => {
        if (r.enabled && r.timeHHMM === hhmm && r.lastTriggeredDate !== todayKey) {
          updateRoutine(r.id, { lastTriggeredDate: todayKey });
          void setMood(r.mood, 'tap');
          showToast(`Routine: ${r.title}`);
        }
      });
    };

    const timer = window.setInterval(check, 5000);
    return () => window.clearInterval(timer);
  }, [routines, activeDays, updateRoutine, setMood, showToast]);

  return null;
};
