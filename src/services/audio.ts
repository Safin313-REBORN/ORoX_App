import type { SoundPack } from '../types/orox';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isWithinQuietHours(enabled: boolean, start = '22:30', end = '07:30'): boolean {
  if (!enabled) return false;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  if (startMins > endMins) {
    return mins >= startMins || mins < endMins;
  }
  return mins >= startMins && mins < endMins;
}

export function playTone(
  kind: 'chirp' | 'purr' | 'tick' | 'buzz' | 'success',
  opts: { enabled: boolean; volume: number; pack: SoundPack; quietHours: boolean }
): void {
  if (!opts.enabled || opts.volume <= 0 || isWithinQuietHours(opts.quietHours)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  const osc = ctx.createOscillator();
  const vol = Math.min(0.25, (opts.volume / 100) * 0.18);

  const packMultiplier = opts.pack === 'retro' ? 1.25 : opts.pack === 'quiet' ? 0.75 : 1.0;
  osc.type = opts.pack === 'retro' ? 'square' : 'sine';

  if (kind === 'tick') {
    osc.frequency.setValueAtTime(660 * packMultiplier, now);
    gain.gain.setValueAtTime(vol * 0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } else if (kind === 'chirp') {
    osc.frequency.setValueAtTime(520 * packMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(840 * packMultiplier, now + 0.14);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } else if (kind === 'purr') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140 * packMultiplier, now);
    osc.frequency.linearRampToValueAtTime(175 * packMultiplier, now + 0.25);
    osc.frequency.linearRampToValueAtTime(135 * packMultiplier, now + 0.5);
    gain.gain.setValueAtTime(vol * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);
  } else if (kind === 'buzz') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    gain.gain.setValueAtTime(vol * 0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  } else {
    osc.frequency.setValueAtTime(480 * packMultiplier, now);
    osc.frequency.setValueAtTime(720 * packMultiplier, now + 0.09);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}
