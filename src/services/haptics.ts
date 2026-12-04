export function triggerHaptic(
  pattern: 'short' | 'long' | 'double' | 'tick' | 'purr' | 'buzz',
  opts: { enabled: boolean; strength: number }
): void {
  if (!opts.enabled || opts.strength <= 0) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;

  const scale = Math.max(0.3, opts.strength / 100);
  const ms = (v: number) => Math.max(8, Math.round(v * scale));

  try {
    switch (pattern) {
      case 'tick':
      case 'short':
        navigator.vibrate(ms(20));
        break;
      case 'double':
        navigator.vibrate([ms(20), 40, ms(30)]);
        break;
      case 'purr':
        navigator.vibrate([ms(30), 25, ms(40), 25, ms(30)]);
        break;
      case 'buzz':
        navigator.vibrate([ms(60), 30, ms(60)]);
        break;
      case 'long':
        navigator.vibrate(ms(120));
        break;
    }
  } catch {
    // Ignore blocked vibration calls
  }
}
