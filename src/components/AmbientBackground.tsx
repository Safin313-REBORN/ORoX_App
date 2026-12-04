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
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetParallax.current = { x: nx, y: ny };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const saveData = (
      navigator as unknown as { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    if (isMobile || cores <= 4 || saveData) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const targetFps = 36;
    const minFrameMs = 1000 / targetFps;
    const particleCount = 18;

    let width = 390;
    let height = 844;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : 390;
      height = parent ? parent.clientHeight : 844;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: DustParticle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.1,
      baseAlpha: 0.08 + Math.random() * 0.12,
      speedY: (isSleepy ? 0.12 : 0.22) + Math.random() * 0.18,
      swayAmp: 5 + Math.random() * 8,
      swayFreq: 0.0005 + Math.random() * 0.0006,
      phase: Math.random() * Math.PI * 2,
    }));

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
        (targetParallax.current.x * 12 - currentParallax.current.x) * 0.08;
      currentParallax.current.y +=
        (targetParallax.current.y * 12 - currentParallax.current.y) * 0.08;
      particleParallax.current.x +=
        (targetParallax.current.x * 6 - particleParallax.current.x) * 0.08;
      particleParallax.current.y +=
        (targetParallax.current.y * 6 - particleParallax.current.y) * 0.08;

      if (orbParallaxRef.current) {
        orbParallaxRef.current.style.transform = `translate3d(${currentParallax.current.x.toFixed(
          1
        )}px, ${currentParallax.current.y.toFixed(1)}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);
      const speedScale = isSleepy ? 0.45 : 1;
      const alphaScale = isSleepy ? 0.4 : 1;
      ctx.fillStyle = '#C9A96A';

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

        ctx.globalAlpha = p.baseAlpha * alphaScale;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const startTimeout = window.setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, 100);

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
      {/* Layer A & B: Smooth GPU radial-gradient orbs (no expensive CSS blur filters) */}
      <div
        ref={orbParallaxRef}
        className="absolute inset-0 transition-opacity duration-[900ms] will-change-transform"
        style={{ opacity: effectiveIntensity }}
      >
        <div
          className={`absolute -top-32 -left-28 w-[440px] h-[440px] rounded-full ${
            reducedMotion ? '' : 'orb-loop-1'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background: isHappy
              ? 'radial-gradient(circle, rgba(201,169,106,0.11) 0%, rgba(201,169,106,0.03) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(246,239,217,0.08) 0%, rgba(246,239,217,0.02) 45%, transparent 72%)',
          }}
        />
        <div
          className={`absolute top-[22%] -right-36 w-[460px] h-[460px] rounded-full ${
            reducedMotion ? '' : 'orb-loop-2'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,106,0.09) 0%, rgba(201,169,106,0.025) 45%, transparent 70%)',
          }}
        />
        <div
          className={`absolute -bottom-32 left-[4%] w-[420px] h-[420px] rounded-full ${
            reducedMotion ? '' : 'orb-loop-3'
          } ${isSleepy ? 'orb-sleepy-slow' : ''}`}
          style={{
            background:
              'radial-gradient(circle, rgba(246,239,217,0.065) 0%, rgba(246,239,217,0.015) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Layer F: Mood reactive tints */}
      <div
        className="absolute inset-0 transition-opacity duration-[900ms]"
        style={{
          opacity: isLove ? 1 : 0,
          background:
            'radial-gradient(circle at 50% 34%, rgba(212,115,106,0.06) 0%, transparent 64%)',
        }}
      />
      <div
        className={`absolute -inset-16 transition-opacity duration-[900ms] ${
          !reducedMotion && isDizzy ? 'ambient-swirl' : ''
        }`}
        style={{
          opacity: isDizzy ? 1 : 0,
          background:
            'radial-gradient(circle at 46% 36%, rgba(157,180,255,0.05) 0%, transparent 62%)',
        }}
      />

      {!reducedMotion && isTalking && (
        <motion.div
          key={speechBoundaryPulse}
          initial={{ opacity: 0.14, scale: 0.96 }}
          animate={{ opacity: 0.04, scale: 1.04 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[380px] h-[300px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,106,0.22) 0%, rgba(201,169,106,0.05) 45%, transparent 70%)',
          }}
        />
      )}

      {/* Layer G: Per-screen atmospheric variations */}
      {isHome && (
        <div
          className="absolute top-2 left-1/2 -translate-x-1/2 w-[380px] h-[300px] rounded-full transition-opacity duration-[900ms]"
          style={{
            opacity: effectiveIntensity * 0.9,
            background:
              'radial-gradient(ellipse at center, rgba(246,239,217,0.08) 0%, rgba(246,239,217,0.02) 45%, transparent 70%)',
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
          animate={{ scale: [1, 1.05, 1], opacity: [0.08, 0.14, 0.08] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,106,0.35) 0%, rgba(201,169,106,0.08) 45%, transparent 70%)',
          }}
        />
      )}

      {!reducedMotion && isSpeak && isTalking && (
        <motion.div
          animate={{ opacity: [0.05, 0.12, 0.05], scaleX: [0.94, 1.05, 0.94] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[16%] left-1/2 -translate-x-1/2 w-[320px] h-[110px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,169,106,0.28) 0%, transparent 70%)',
          }}
        />
      )}

      {/* Layer C: Lightweight dust-in-light canvas */}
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
