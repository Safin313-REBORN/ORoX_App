import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { ClockStyle, DisplayMode, RobotMood } from '../types/orox';

interface RobotTwinProps {
  mood: RobotMood;
  eyeColor?: string;
  brightness?: number;
  displayMode?: DisplayMode;
  clockStyle?: ClockStyle;
  is24Hour?: boolean;
  size?: 'hero' | 'medium' | 'compact' | 'mini';
  interactive?: boolean;
  sharedLayout?: boolean;
  showWordmark?: boolean;
  showReflection?: boolean;
  showPairingRings?: boolean;
  ledTone?: 'ember' | 'gold';
  onTap?: () => void;
  onHold?: () => void;
  onShake?: () => void;
}

export const RobotFaceSvg: React.FC<{
  mood: RobotMood;
  color?: string;
  className?: string;
  gaze?: { x: number; y: number };
  saccade?: { x: number; y: number };
  blinking?: boolean;
  speechPulse?: number;
  reducedMotion?: boolean;
}> = ({
  mood,
  color = '#F6EFD9',
  className = 'w-full h-36',
  gaze = { x: 0, y: 0 },
  saccade = { x: 0, y: 0 },
  blinking = false,
  speechPulse = 0,
  reducedMotion = false,
}) => {
  const gx = gaze.x + saccade.x;
  const gy = gaze.y + saccade.y;

  return (
    <svg viewBox="0 0 220 140" className={`relative z-10 ${className}`} aria-hidden="true">
      <motion.g
        key={mood}
        initial={reducedMotion ? { opacity: 0.7 } : { opacity: 0.65, scale: 0.96 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
          {/* EYES */}
          {(mood === 'idle' || mood === 'happy' || mood === 'talk') && (
            <motion.g
              animate={{ x: gx, y: gy }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
            >
              <motion.g
                animate={{ scaleY: blinking ? 0.08 : 1 }}
                transition={{ duration: 0.09 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                <rect x="46" y="34" width="38" height="48" rx="19" fill={color} />
                <rect x="136" y="34" width="38" height="48" rx="19" fill={color} />
              </motion.g>
            </motion.g>
          )}

          {mood === 'purr' && (
            <motion.g animate={{ x: gx * 0.6, y: gy * 0.6 }}>
              <path
                d="M 46 62 Q 65 40 84 62"
                stroke={color}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 136 62 Q 155 40 174 62"
                stroke={color}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            </motion.g>
          )}

          {mood === 'love' && (
            <motion.g animate={{ x: gx * 0.5, y: gy * 0.5 }}>
              <path
                d="M65 76 C65 76 43 58 43 43 C43 33 53 28 60 34 C63 36 65 40 65 40 C65 40 67 36 70 34 C77 28 87 33 87 43 C87 58 65 76 65 76 Z"
                fill={color}
              />
              <path
                d="M155 76 C155 76 133 58 133 43 C133 33 143 28 150 34 C153 36 155 40 155 40 C155 40 157 36 160 34 C167 28 177 33 177 43 C177 58 155 76 155 76 Z"
                fill={color}
              />
            </motion.g>
          )}

          {mood === 'sleepy' && (
            <g>
              <path
                d="M 46 58 Q 65 70 84 58"
                stroke={color}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 136 58 Q 155 70 174 58"
                stroke={color}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <motion.text
                x="166"
                y="38"
                fill="#C9A96A"
                fontFamily="JetBrains Mono, monospace"
                fontSize="16"
                fontWeight="500"
                animate={reducedMotion ? undefined : { y: [0, -10, -16], opacity: [0, 1, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
              >
                z
              </motion.text>
              <motion.text
                x="182"
                y="26"
                fill="#C9A96A"
                fontFamily="JetBrains Mono, monospace"
                fontSize="12"
                fontWeight="500"
                animate={reducedMotion ? undefined : { y: [0, -8, -14], opacity: [0, 0.85, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 0.9, ease: 'easeOut' }}
              >
                z
              </motion.text>
            </g>
          )}

          {mood === 'dizzy' && (
            <g>
              <motion.path
                d="M65 56 m-16 0 a16 16 0 1 0 32 0 a11 11 0 1 0 -22 0 a6 6 0 1 0 12 0"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                animate={reducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
              <motion.path
                d="M155 56 m-16 0 a16 16 0 1 0 32 0 a11 11 0 1 0 -22 0 a6 6 0 1 0 12 0"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                animate={reducedMotion ? undefined : { rotate: -360 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
            </g>
          )}

          {mood === 'grumpy' && (
            <motion.g animate={{ x: gx * 0.5, y: gy * 0.5 }}>
              <path d="M 46 42 L 84 54" stroke={color} strokeWidth="6" strokeLinecap="round" />
              <rect x="48" y="52" width="34" height="24" rx="12" fill={color} />
              <path d="M 174 42 L 136 54" stroke={color} strokeWidth="6" strokeLinecap="round" />
              <rect x="138" y="52" width="34" height="24" rx="12" fill={color} />
            </motion.g>
          )}

          {mood === 'wink' && (
            <motion.g animate={{ x: gx * 0.6, y: gy * 0.6 }}>
              <rect x="46" y="34" width="38" height="48" rx="19" fill={color} />
              <path
                d="M 136 58 Q 155 42 174 58"
                stroke={color}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            </motion.g>
          )}

          {mood === 'surprised' && (
            <motion.g animate={{ x: gx * 0.8, y: gy * 0.8 }}>
              <circle cx="65" cy="56" r="21" fill={color} />
              <circle cx="155" cy="56" r="21" fill={color} />
            </motion.g>
          )}

          {mood === 'cool' && (
            <motion.g animate={{ x: gx * 0.4, y: gy * 0.4 }}>
              <rect x="38" y="42" width="52" height="28" rx="9" fill={color} />
              <rect x="130" y="42" width="52" height="28" rx="9" fill={color} />
              <line x1="90" y1="52" x2="130" y2="52" stroke={color} strokeWidth="5.5" />
            </motion.g>
          )}

          {/* MOUTH */}
          {(mood === 'happy' || mood === 'purr' || mood === 'love' || mood === 'wink') && (
            <path
              d="M 97 101 Q 110 112 123 101"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {(mood === 'idle' || mood === 'sleepy') && (
            <line
              x1="98"
              y1="104"
              x2="122"
              y2="104"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
          {mood === 'dizzy' && (
            <path
              d="M 95 104 Q 102 97 110 104 T 125 104"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {mood === 'grumpy' && (
            <path
              d="M 97 110 Q 110 99 123 110"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {mood === 'surprised' && (
            <circle cx="110" cy="104" r="9" stroke={color} strokeWidth="4.5" fill="none" />
          )}
          {mood === 'cool' && (
            <path
              d="M 98 102 Q 112 110 126 100"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {mood === 'talk' && (
            <motion.rect
              key={speechPulse}
              x="92"
              y="94"
              width="36"
              height="18"
              rx="9"
              fill={color}
              initial={reducedMotion ? undefined : { scaleY: 1.35 }}
              animate={reducedMotion ? { scaleY: 1 } : { scaleY: [1.3, 0.72, 1.15, 0.85] }}
              transition={{ duration: 0.34, ease: 'easeOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          )}
        </motion.g>
    </svg>
  );
};

export const RobotTwin: React.FC<RobotTwinProps> = ({
  mood,
  eyeColor = '#F6EFD9',
  brightness = 80,
  displayMode = 'face',
  clockStyle = 'minimal',
  is24Hour = true,
  size = 'hero',
  interactive = false,
  sharedLayout = false,
  showWordmark = true,
  showReflection = true,
  showPairingRings = false,
  ledTone = 'ember',
  onTap,
  onHold,
  onShake,
}) => {
  const reducedMotion = useAppReducedMotion();
  const speechBoundaryPulse = useOroxStore((s) => s.speechBoundaryPulse);

  const screenRef = useRef<HTMLDivElement>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [saccade, setSaccade] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [squashed, setSquashed] = useState(false);
  const [purringShake, setPurringShake] = useState(false);
  const [hearts, setHearts] = useState<number[]>([]);

  const holdTimer = useRef<number | null>(null);
  const heldRef = useRef(false);
  const dragHistory = useRef<{ x: number; t: number }[]>([]);
  const lastGazeTs = useRef(0);

  useEffect(() => {
    if (reducedMotion) return;
    let timeoutId = 0;
    const scheduleBlink = () => {
      const wait = 3000 + Math.random() * 3000;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 130);
      }, wait);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || (mood !== 'idle' && mood !== 'happy')) {
      setSaccade({ x: 0, y: 0 });
      return;
    }
    const id = window.setInterval(() => {
      setSaccade({
        x: Number(((Math.random() - 0.5) * 2.4).toFixed(1)),
        y: Number(((Math.random() - 0.5) * 1.4).toFixed(1)),
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [reducedMotion, mood]);

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
    };
  }, []);

  const sizeClasses = {
    hero: { wrap: 'max-w-[300px]', shell: 'p-5', svg: 'h-36', chin: 'w-10', pad: 'p-4' },
    medium: { wrap: 'max-w-[240px]', shell: 'p-4', svg: 'h-28', chin: 'w-8', pad: 'p-4' },
    compact: { wrap: 'max-w-[184px]', shell: 'p-3.5', svg: 'h-20', chin: 'w-8', pad: 'p-2.5' },
    mini: { wrap: 'w-16', shell: 'p-1.5', svg: 'h-10', chin: 'w-4', pad: 'p-1' },
  }[size];

  const handlePointerDown = () => {
    if (!interactive) return;
    heldRef.current = false;
    dragHistory.current = [];
    holdTimer.current = window.setTimeout(() => {
      heldRef.current = true;
      setPurringShake(true);
      setHearts((h) => [...h, Date.now(), Date.now() + 1, Date.now() + 2]);
      setTimeout(() => {
        setPurringShake(false);
        setHearts((h) => h.slice(3));
      }, 1250);
      onHold?.();
    }, 650);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!screenRef.current || reducedMotion) return;
    const now = performance.now();
    if ((mood === 'happy' || mood === 'idle') && now - lastGazeTs.current > 48) {
      lastGazeTs.current = now;
      const rect = screenRef.current.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      setGaze({ x: Number((nx * 5).toFixed(1)), y: Number((ny * 5).toFixed(1)) });
    }
    if (interactive && e.buttons === 1) {
      const ts = Date.now();
      dragHistory.current.push({ x: e.clientX, t: ts });
      dragHistory.current = dragHistory.current.filter((p) => ts - p.t < 450);
      if (dragHistory.current.length >= 6) {
        let reversals = 0;
        for (let i = 2; i < dragHistory.current.length; i++) {
          const dx1 = dragHistory.current[i - 1].x - dragHistory.current[i - 2].x;
          const dx2 = dragHistory.current[i].x - dragHistory.current[i - 1].x;
          if (dx1 * dx2 < -16) reversals++;
        }
        if (reversals >= 2) {
          dragHistory.current = [];
          if (holdTimer.current) window.clearTimeout(holdTimer.current);
          heldRef.current = true;
          onShake?.();
        }
      }
    }
  };

  const handlePointerUp = () => {
    if (!interactive) return;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    if (!heldRef.current) {
      setSquashed(true);
      setTimeout(() => setSquashed(false), 180);
      onTap?.();
    }
  };

  const now = new Date();
  const rawHour = now.getHours();
  const displayHour = is24Hour ? rawHour : rawHour % 12 || 12;
  const timeText = `${String(displayHour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const ampm = rawHour >= 12 ? 'PM' : 'AM';

  return (
    <motion.div
      className={`relative w-full ${sizeClasses.wrap} ${interactive ? 'cursor-pointer select-none' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        setGaze({ x: 0, y: 0 });
        if (holdTimer.current) window.clearTimeout(holdTimer.current);
      }}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        interactive
          ? 'ORoX live twin. Tap for happy, hold for purr, drag rapidly to make dizzy.'
          : undefined
      }
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setSquashed(true);
          setTimeout(() => setSquashed(false), 180);
          onTap?.();
        }
      }}
    >
      {showPairingRings && !reducedMotion && (
        <motion.div
          animate={{ scale: [0.95, 1.09], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          className="pointer-events-none absolute -inset-4 rounded-shell border border-lux-gold/45"
          aria-hidden="true"
        />
      )}
      <div
        className="pointer-events-none absolute -inset-8 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(246,239,217,0.09) 0%, transparent 68%)',
        }}
        aria-hidden="true"
      />

      {!reducedMotion &&
        hearts.map((id, i) => (
          <motion.span
            key={id}
            initial={{ opacity: 0.95, y: 0, x: (i - 1) * 18, scale: 0.7 }}
            animate={{ opacity: 0, y: -48, scale: 1.2 }}
            transition={{ duration: 1.15, ease: 'easeOut' }}
            className="pointer-events-none absolute top-4 left-1/2 z-30 text-lux-gold text-sm"
            aria-hidden="true"
          >
            ♥
          </motion.span>
        ))}

      <motion.div
        animate={
          reducedMotion
            ? undefined
            : purringShake
            ? { x: [-1.5, 1.5, -1.5, 1.5, 0], y: [0, -1, 1, 0], scale: 1.01 }
            : squashed
            ? { scaleX: 1.05, scaleY: 0.94 }
            : { scale: [1, 1.015, 1], y: [0, -3, 0] }
        }
        transition={
          purringShake
            ? { duration: 0.25, repeat: 4, ease: 'linear' }
            : squashed
            ? { duration: 0.14, ease: 'easeOut' }
            : {
                scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        className={`relative z-10 rounded-shell bg-lux-ceramic ${sizeClasses.shell} shadow-[0_24px_50px_-14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.9)] border border-white/60`}
      >
        <div className="flex items-center justify-between px-1.5 pb-2.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-1 h-1 rounded-full bg-lux-glass/25" />
            <span className="w-1 h-1 rounded-full bg-lux-glass/25" />
            {size !== 'mini' && <span className="w-1 h-1 rounded-full bg-lux-glass/25" />}
          </div>
          {showWordmark && size !== 'mini' && (
            <span className="font-mono text-lux-label uppercase text-lux-glass/60">ORoX</span>
          )}
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              ledTone === 'gold'
                ? 'bg-lux-gold shadow-[0_0_6px_rgba(201,169,106,0.75)]'
                : 'bg-lux-ember shadow-[0_0_6px_rgba(184,125,75,0.75)]'
            }`}
          />
        </div>

        <div
          ref={screenRef}
          style={{ opacity: 0.35 + (brightness / 100) * 0.65 }}
          className={`relative rounded-screen bg-lux-glass aspect-[5/4] flex items-center justify-center overflow-hidden ${sizeClasses.pad} border border-lux-gold/75 shadow-[inset_0_0_26px_rgba(246,239,217,0.14),inset_0_1px_0_rgba(255,255,255,0.1)]`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {displayMode === 'face' && (
              <motion.div
                key="mode-face"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full flex items-center justify-center"
              >
                <RobotFaceSvg
                  mood={mood}
                  color={eyeColor}
                  className={`w-full ${sizeClasses.svg}`}
                  gaze={gaze}
                  saccade={saccade}
                  blinking={blinking}
                  speechPulse={speechBoundaryPulse}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            )}

            {displayMode === 'clock' && (
              <motion.div
                key="mode-clock"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative z-10 text-center"
              >
                <p
                  className={`${
                    clockStyle === 'mono'
                      ? 'font-mono'
                      : clockStyle === 'split'
                      ? 'font-serif'
                      : 'font-sans'
                  } text-lux-clock text-lux-cream tabular-nums`}
                >
                  {timeText}
                  {!is24Hour && (
                    <span className="ml-1 text-xs font-mono text-lux-gold">{ampm}</span>
                  )}
                </p>
                <p className="font-mono text-lux-label uppercase text-lux-gold mt-1">
                  Thu · Dec 03
                </p>
              </motion.div>
            )}

            {displayMode === 'weather' && (
              <motion.div
                key="mode-weather"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative z-10 flex flex-col items-center gap-1"
              >
                {/* Sample weather data */}
                <p className="font-sans text-lux-clock text-lux-cream tabular-nums">22°C</p>
                <p className="font-mono text-lux-label uppercase text-lux-gold">Clear</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="pt-2.5 flex items-center justify-center">
          <span className={`${sizeClasses.chin} h-1 rounded-full bg-lux-glass/15`} />
        </div>
      </motion.div>

      {showReflection && (
        <div
          className="relative mx-auto w-56 h-6 -mt-1.5 flex flex-col items-center pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="w-48 h-4 rounded-full"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, transparent 72%)',
            }}
          />
          <div
            className="w-40 h-3 -mt-2 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(246,239,217,0.06) 0%, transparent 72%)',
            }}
          />
        </div>
      )}
    </motion.div>
  );
};
