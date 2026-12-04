import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';
import { useOroxStore } from '../store/useOroxStore';
import type { RobotMood } from '../types/orox';

interface AmbientBackgroundProps {
  mood: RobotMood;
  intensity?: number;
}

interface DustParticle {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  blur: number;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  mood,
  intensity = 1,
}) => {
  const { pathname } = useLocation();
  const reducedMotion = useAppReducedMotion();
  const speechBoundaryPulse = useOroxStore((s) => s.speechBoundaryPulse);
  const speaking = useOroxStore((s) => s.deviceStatus.speaking);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbParallaxRef = useRef<HTMLDivElement | null>(null);
  const targetParallax = useRef({ x: 0, y: 0 });
  const currentParallax = useRef({ x: 0, y: 0 });
  const particleParallax = useRef({ x: 0, y: 0 });

  const isSleepy = mood === 'sleepy';
  const isHappy = mood === 'happy' || mood === 'purr';
  const isLove = mood === 'love' || mood === 'purr';
  const isDizzy = mood === 'dizzy';
  const isTalking = mood === 'talk' || speaking;

  const isPairing = pathname === '/pairing';
  const isFocus = pathname === '/routines/focus';
  const isSpeak = pathname.startsWith('/speak');
  const isHome = pathname === '/home';

  const effectiveIntensity = (isSleepy ? 0.4 : 1) * intensity;

  useEffect(() => {
    if (reducedMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetParallax.current = { x: nx, y: ny };
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 30));
      const ny = Math.max(-1, Math.min(1, (e.beta - 35) / 30));
      targetParallax.current = { x: nx, y: ny };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cores = navigator.hardwareConcurrency || 4;
    const saveData = (
      navigator as unknown as { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const targetFps = cores <= 4 || saveData ? 30 : 60;
    const minFrameMs = 1000 / targetFps;
    const particleCount = cores <= 4 ? 24 : 32;

    let width = 390;
    let height = 844;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : 390;
      height = parent ? parent.clientHeight : 844;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: DustParticle[] = Array.from({ length: particleCount }, () => {
      const r = 1 + Math.random() * 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        baseAlpha: 0.08 + Math.random() * 0.12,
        speedY: (isSleepy ? 0.12 : 0.24) + Math.random() * 0.22,
        swayAmp: 6 + Math.random() * 10,
        swayFreq: 0.0006 + Math.random() * 0.0007,
        phase: Math.random() * Math.PI * 2,
        blur: r < 1.7 ? 1.2 : 0,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.visibilityState === 'hidden';

    const onVisibility = () => {
      hidden = document.visibilityState === 'hidden';
      if (!hidden) lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', resize);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (hidden) return;
      const dt = now - lastTime;
      if (dt < minFrameMs) return;
      lastTime = now;

      currentParallax.current.x +=
        (targetParallax.current.x * 14 - currentParallax.current.x) * 0.08;
      currentParallax.current.y +=
        (targetParallax.current.y * 14 - currentParallax.current.y) * 0.08;
      particleParallax.current.x +=
        (targetParallax.current.x * 8 - particleParallax.current.x) * 0.08;
      particleParallax.current.y +=
        (targetParallax.current.y * 8 - particleParallax.current.y) * 0.08;

      if (orbParallaxRef.current) {
        orbParallaxRef.current.style.transform = `translate3d(${currentParallax.current.x.toFixed(
          2
        )}px, ${currentParallax.current.y.toFixed(2)}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);
      const speedScale = isSleepy ? 0.45 : 1;
      const alphaScale = isSleepy ? 0.4 : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY * speedScale * (dt / 16.6);
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const swayX = Math.sin(now * p.swayFreq + p.phase) * p.swayAmp;
        const drawX = p.x + swayX + particleParallax.current.x;
        const drawY = p.y + particleParallax.current.y;

        ctx.save();
        if (p.blur > 0) ctx.filter = `blur(${p.blur}px)`;
        ctx.fillStyle = `rgba(201, 169, 106, ${(p.baseAlpha * alphaScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const startTimeout = window.setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, 120);

    return () => {
      window.clearTimeout(startTimeout);
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, isSleepy]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-lux-bg"
    >
      {/* Layer A & B: Three soft edge-placed orbs (6-10% opacity, 90-120px blur) */}
      <div
        ref={orbParallaxRef}
        className="absolute inset-0 transition-opacity duration-[1200ms]"
        style={{ opacity: effectiveIntensity }}
      >
        <div
          className={`absolute -top-24 -left-20 w-[300px] h-[300px] rounded-full blur-[105px] ${
            reducedMotion ? '' : 'orb-loop-1'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background: isHappy
              ? 'radial-gradient(circle, rgba(201,169,106,0.10) 0%, transparent 72%)'
              : 'radial-gradient(circle, rgba(246,239,217,0.08) 0%, transparent 72%)',
          }}
        />
        <div
          className={`absolute top-[28%] -right-28 w-[320px] h-[320px] rounded-full blur-[115px] ${
            reducedMotion ? '' : 'orb-loop-2'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,106,0.08) 0%, transparent 70%)',
          }}
        />
        <div
          className={`absolute -bottom-24 left-[12%] w-[280px] h-[280px] rounded-full blur-[95px] ${
            reducedMotion ? '' : 'orb-loop-3'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background:
              'radial-gradient(circle, rgba(246,239,217,0.06) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Layer F: Mood reactive 1.2s tints */}
      <div
        className="absolute inset-0 transition-opacity duration-[1200ms]"
        style={{
          opacity: isLove ? 1 : 0,
          background:
            'radial-gradient(circle at 50% 34%, rgba(212,115,106,0.05) 0%, transparent 64%)',
        }}
      />
      <div
        className={`absolute -inset-16 transition-opacity duration-[1200ms] ${
          !reducedMotion && isDizzy ? 'ambient-swirl' : ''
        }`}
        style={{
          opacity: isDizzy ? 1 : 0,
          background:
            'radial-gradient(circle at 46% 36%, rgba(157,180,255,0.04) 0%, transparent 62%)',
        }}
      />

      {!reducedMotion && isTalking && (
        <motion.div
          key={speechBoundaryPulse}
          initial={{ opacity: 0.14, scale: 0.96 }}
          animate={{ opacity: 0.04, scale: 1.04 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[320px] h-[240px] rounded-full blur-[80px]"
          style={{
            background: 'radial-gradient(circle, rgba(201,169,106,0.35), transparent 70%)',
          }}
        />
      )}

      {/* Layer G: Per-screen atmospheric variations */}
      {isHome && (
        <div
          className="absolute top-6 left-1/2 -translate-x-1/2 w-[280px] h-[220px] rounded-full blur-[85px] transition-opacity duration-[1200ms]"
          style={{
            opacity: effectiveIntensity * 0.9,
            background:
              'radial-gradient(ellipse at center, rgba(246,239,217,0.08) 0%, transparent 70%)',
          }}
        />
      )}

      {!reducedMotion && isPairing && (
        <div className="absolute top-[33%] left-1/2 -translate-x-1/2 -translate-y-1/2">
          {[0, 1].map((idx) => (
            <motion.span
              key={idx}
              initial={{ scale: 0.5, opacity: 0.25 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, delay: idx * 1, ease: 'easeOut' }}
              className="absolute -inset-24 rounded-full border border-lux-gold/30"
            />
          ))}
        </div>
      )}

      {!reducedMotion && isFocus && (
        <motion.div
          animate={{ scale: [1, 1.06, 1], opacity: [0.07, 0.12, 0.07] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[28%] left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full blur-[90px]"
          style={{
            background: 'radial-gradient(circle, rgba(201,169,106,0.9), transparent 70%)',
          }}
        />
      )}

      {!reducedMotion && isSpeak && isTalking && (
        <motion.div
          animate={{ opacity: [0.03, 0.09, 0.03], scaleX: [0.92, 1.06, 0.92] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[280px] h-[64px] rounded-full blur-[44px]"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(201,169,106,0.45), transparent)',
          }}
        />
      )}

      {/* Layer C: Dust-in-light canvas */}
      {!reducedMotion && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}

      {/* Layer D: Faint static film grain (3%) & soft radial vignette */}
      <div className="lux-grain absolute inset-0" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 52%, rgba(7,7,8,0.68) 100%)',
        }}
      />
    </div>
  );
};
