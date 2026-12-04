import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BottomSheet, LuxButton } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';

export const AccountPrivacyPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useOroxStore();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.accountName);

  const exportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      deviceName: state.deviceName,
      wifiNetwork: state.wifiNetwork,
      connectionMode: state.connectionMode,
      speakHistory: state.speakHistory,
      routines: state.routines,
      display: {
        mode: state.displayMode,
        eyeColor: state.eyeColor,
        brightness: state.brightness,
        clockStyle: state.clockStyle,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orox-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    state.triggerTapFeedback('success');
    state.showToast('Data exported as JSON');
  };

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-3 pb-2 flex items-center gap-3.5">
        <Link
          to="/settings"
          aria-label="Back to Device settings"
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
          <p className="font-mono text-lux-label uppercase text-lux-secondary">Settings</p>
          <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">
            Account &amp; privacy
          </h1>
        </div>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-4 pt-2">
        <section
          aria-label="Account profile"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex flex-col gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-lux-bg border border-lux-gold/70 flex items-center justify-center shrink-0">
              <span className="font-serif text-xl text-lux-gold">
                {state.accountName.charAt(0)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              {editingName ? (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    state.setAccountName(nameDraft);
                    setEditingName(false);
                  }}
                >
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={24}
                    aria-label="Your name"
                    autoFocus
                    className="w-full min-w-0 rounded-lg bg-lux-bg border border-lux-gold/60 px-2.5 py-1 font-sans text-lux-body text-lux-ivory focus:outline-none focus:ring-1 focus:ring-lux-gold"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-full bg-lux-gold text-lux-on-gold font-mono text-lux-micro uppercase shrink-0"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-lux-title text-lux-ivory truncate">
                    {state.accountName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(state.accountName);
                      setEditingName(true);
                    }}
                    className="font-mono text-lux-micro uppercase text-lux-gold hover:underline shrink-0"
                  >
                    Edit
                  </button>
                </div>
              )}
              <span className="font-mono text-lux-label text-lux-secondary truncate">
                {state.accountEmail}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <LuxButton
              type="button"
              onClick={() => state.showToast('Signed in with Apple')}
              className="w-full py-3 px-4 rounded-full bg-lux-bg border border-white/[0.12] hover:border-lux-gold/60 transition-colors inline-flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
            >
              <svg
                className="w-4 h-4 text-lux-ivory shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M16.36 12.7c0-2.1 1.72-3.12 1.8-3.17-1-1.44-2.52-1.64-3.06-1.66-1.29-.13-2.53.77-3.19.77-.67 0-1.68-.75-2.77-.73-1.42.02-2.73.83-3.46 2.1-1.49 2.58-.38 6.39 1.06 8.48.71 1.02 1.55 2.16 2.65 2.12 1.07-.04 1.47-.69 2.76-.69 1.29 0 1.65.69 2.77.67 1.15-.02 1.87-1.04 2.57-2.06.82-1.19 1.15-2.34 1.17-2.4-.03-.01-2.3-.88-2.3-3.42zM14.27 6.5c.58-.71.98-1.69.87-2.67-.84.03-1.86.56-2.46 1.26-.53.61-1 1.61-.88 2.56.94.07 1.89-.46 2.47-1.15z" />
              </svg>
              <span className="font-sans text-lux-caption text-lux-ivory font-medium">
                Continue with Apple
              </span>
            </LuxButton>

            <LuxButton
              type="button"
              onClick={() => state.showToast('Signed in with Google')}
              className="w-full py-3 px-4 rounded-full bg-lux-bg border border-white/[0.12] hover:border-lux-gold/60 transition-colors inline-flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
            >
              <svg
                className="w-4 h-4 text-lux-ivory shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.5 12.2c0-.6-.05-1.2-.15-1.7H12v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.6z" />
                <path d="M12 21c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.9v2.3C5.4 19 8.5 21 12 21z" />
                <path d="M6.9 13.7a5.4 5.4 0 0 1 0-3.4V8H3.9a9 9 0 0 0 0 8l3-2.3z" />
                <path d="M12 6.5c1.3 0 2.5.5 3.4 1.3l2.6-2.6A8.9 8.9 0 0 0 12 3C8.5 3 5.4 5 3.9 8l3 2.3c.7-2.2 2.7-3.8 5.1-3.8z" />
              </svg>
              <span className="font-sans text-lux-caption text-lux-ivory font-medium">
                Continue with Google
              </span>
            </LuxButton>
          </div>
        </section>

        <section aria-label="Your data" className="flex flex-col gap-2">
          <span className="font-mono text-lux-label uppercase text-lux-secondary">Your data</span>
          <div className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden">
            <ul className="divide-y divide-white/[0.08]">
              {[
                {
                  key: 'analyticsEnabled' as const,
                  title: 'Analytics',
                  desc: 'Share anonymous diagnostics to improve ORoX',
                  checked: state.analyticsEnabled,
                },
                {
                  key: 'cloudSyncEnabled' as const,
                  title: 'Cloud sync',
                  desc: 'Back up saved phrases, moods, and routines',
                  checked: state.cloudSyncEnabled,
                },
              ].map((row) => (
                <li key={row.key} className="px-4 py-4 flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-sans text-lux-title text-lux-ivory">{row.title}</span>
                    <span className="font-sans text-lux-caption text-lux-secondary">
                      {row.desc}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={row.checked}
                    aria-label={`Toggle ${row.title}`}
                    onClick={() => {
                      state.triggerTapFeedback('tick');
                      state.setPrivacyToggle(row.key, !row.checked);
                    }}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                      row.checked ? 'bg-lux-gold' : 'bg-lux-bg border border-white/[0.12]'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className={`inline-block h-5 w-5 rounded-full ${
                        row.checked ? 'ml-6 bg-lux-on-gold' : 'ml-1 bg-lux-secondary'
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-label="Data management"
          className="rounded-card bg-lux-card border border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          <ul className="divide-y divide-white/[0.08]">
            <li>
              <button
                type="button"
                onClick={exportJson}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-ivory">Export my data</span>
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
            <li>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                <span className="font-sans text-lux-title text-lux-red">Delete account</span>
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

        <p className="text-center font-mono text-lux-label uppercase text-lux-secondary pt-1 tabular-nums">
          ORoX App · v2.4.0 (184)
        </p>
      </main>

      <BottomSheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        ariaLabel="Confirm delete account"
      >
        <div className="flex flex-col gap-3">
          <p className="font-mono text-lux-label uppercase text-lux-red">Delete account</p>
          <p className="font-sans text-lux-body text-lux-ivory">
            Remove all local ORoX preferences, spoken history, and routines?
          </p>
          <div className="flex gap-2 pt-2">
            <LuxButton
              type="button"
              onClick={() => {
                state.deleteAccountLocal();
                navigate('/welcome');
              }}
              className="flex-1 py-3 rounded-full bg-lux-red text-lux-bg font-sans text-lux-cta"
            >
              Delete
            </LuxButton>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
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
