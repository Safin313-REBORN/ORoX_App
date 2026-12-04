import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RobotTwin } from '../components/RobotTwin';
import { LuxButton } from '../components/MotionPrimitives';
import { useOroxStore } from '../store/useOroxStore';

const VOICE_NAMES: Record<number, string> = { 1: 'Calm', 2: 'Warm', 3: 'Crisp' };

export const SpeakPage: React.FC = () => {
  const [text, setText] = useState('Meeting starts in five minutes.');
  const status = useOroxStore((s) => s.deviceStatus);
  const eyeColor = useOroxStore((s) => s.eyeColor);
  const savedPhrases = useOroxStore((s) => s.savedPhrases);
  const voiceTone = useOroxStore((s) => s.voiceTone);
  const voicePitch = useOroxStore((s) => s.voicePitch);
  const voiceVolume = useOroxStore((s) => s.voiceVolume);
  const setVoiceParams = useOroxStore((s) => s.setVoiceParams);
  const speakText = useOroxStore((s) => s.speakText);
  const triggerTapFeedback = useOroxStore((s) => s.triggerTapFeedback);

  const handleSpeak = () => {
    if (!text.trim()) return;
    void speakText(text);
  };

  return (
    <div className="flex-1 flex flex-col justify-between pb-4">
      <header className="px-6 pt-12 pb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <RobotTwin
            mood={status.speaking ? 'talk' : status.mood}
            eyeColor={eyeColor}
            size="mini"
            sharedLayout
            showWordmark={false}
            showReflection={false}
          />
          <div>
            <p className="font-mono text-lux-label uppercase text-lux-secondary">Voice</p>
            <h1 className="font-serif text-lux-serif text-lux-ivory mt-0.5">Say it.</h1>
          </div>
        </div>

        <Link
          to="/speak/history"
          aria-label="Message history"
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
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
            <polyline points="12 7 12 12 15 14" />
          </svg>
        </Link>
      </header>

      <main className="px-6 flex-1 flex flex-col gap-5 pt-2">
        <section aria-label="Message input">
          <div className="p-5 rounded-card bg-lux-card border border-white/[0.08] focus-within:border-lux-gold/50 transition-colors shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex flex-col gap-3">
            <label htmlFor="speak-input" className="sr-only">
              Message for ORoX to speak
            </label>
            <textarea
              id="speak-input"
              rows={4}
              maxLength={140}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-transparent border-0 p-0 text-lux-ivory font-sans text-lux-body placeholder:text-lux-secondary/60 focus:outline-none resize-none caret-lux-gold"
              placeholder="Type something for ORoX..."
            />
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
              <span className="font-mono text-lux-label uppercase text-lux-secondary">
                {status.speaking ? 'Speaker · Speaking' : 'Speaker · Ready'}
              </span>
              <span className="font-mono text-lux-label text-lux-gold tabular-nums">
                {text.length} / 140
              </span>
            </div>
          </div>
        </section>

        <section aria-label="Saved phrases" className="flex flex-col gap-2.5">
          <span className="font-mono text-lux-label uppercase text-lux-secondary">
            Saved phrases
          </span>
          <div className="flex flex-wrap gap-2">
            {savedPhrases.map((phrase) => (
              <LuxButton
                key={phrase}
                type="button"
                onClick={() => {
                  triggerTapFeedback('tick');
                  setText(phrase);
                }}
                className="px-3 py-1.5 rounded-full bg-transparent border border-white/[0.08] font-sans text-lux-caption text-lux-secondary hover:border-lux-gold/60 hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
              >
                {phrase}
              </LuxButton>
            ))}
          </div>
        </section>

        <section
          aria-label="Voice tuning"
          className="p-4 rounded-card bg-lux-card border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="voice-slider"
                className="font-mono text-lux-label uppercase text-lux-secondary"
              >
                Voice
              </label>
              <span className="font-mono text-lux-label text-lux-gold">
                {VOICE_NAMES[voiceTone] || 'Warm'}
              </span>
            </div>
            <input
              id="voice-slider"
              type="range"
              min={1}
              max={3}
              step={1}
              value={voiceTone}
              onChange={(e) => setVoiceParams({ voiceTone: Number(e.target.value) })}
              className="lux-slider w-full"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pitch-slider"
                className="font-mono text-lux-label uppercase text-lux-secondary"
              >
                Pitch
              </label>
              <span className="font-mono text-lux-label text-lux-gold tabular-nums">
                {voicePitch.toFixed(1)}x
              </span>
            </div>
            <input
              id="pitch-slider"
              type="range"
              min={0.8}
              max={1.3}
              step={0.1}
              value={voicePitch}
              onChange={(e) => setVoiceParams({ voicePitch: Number(e.target.value) })}
              className="lux-slider w-full"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="volume-slider"
                className="font-mono text-lux-label uppercase text-lux-secondary"
              >
                Volume
              </label>
              <span className="font-mono text-lux-label text-lux-gold tabular-nums">
                {voiceVolume}%
              </span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={voiceVolume}
              onChange={(e) => setVoiceParams({ voiceVolume: Number(e.target.value) })}
              className="lux-slider w-full"
            />
          </div>
        </section>

        <section aria-label="Speak actions" className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <LuxButton
              type="button"
              sweep
              soundOnTap={false}
              onClick={handleSpeak}
              disabled={!text.trim() || status.speaking}
              className={`h-btn flex-1 px-6 rounded-full bg-lux-gold text-lux-on-gold font-sans text-lux-cta inline-flex items-center justify-center gap-2 shadow-[0_14px_34px_-8px_rgba(201,169,106,0.42)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold ${
                status.speaking ? 'lux-sweep-once' : ''
              }`}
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
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>{status.speaking ? 'Speaking...' : 'Speak'}</span>
            </LuxButton>

            <button
              type="button"
              disabled
              aria-label="Voice input coming soon"
              className="w-14 h-btn rounded-full bg-lux-card border border-white/[0.08] text-lux-secondary opacity-50 cursor-not-allowed inline-flex items-center justify-center shrink-0"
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
                <line x1="2" y1="2" x2="22" y2="22" />
                <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
                <path d="M5 10v2a7 7 0 0 0 12 5" />
                <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
                <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
            </button>
          </div>
          <p className="text-right font-mono text-lux-label text-lux-secondary">
            Voice input coming soon
          </p>
        </section>
      </main>
    </div>
  );
};
