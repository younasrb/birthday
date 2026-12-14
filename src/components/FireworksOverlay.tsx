import React, { useEffect, useRef } from 'react';
import { subscribeFireworks, type FireworksIntensity } from '../utils/confetti';

type ShellType = 'chrysanthemum' | 'doubleRing' | 'willow' | 'heart' | 'crackle';

interface TrailPoint {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: number;
  secondaryHue: number;
  shellType: ShellType;
  scale: number;
  trail: TrailPoint[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  hue: number;
  sat: number;
  light: number;
  alpha: number;
  decay: number;
  size: number;
  trail: TrailPoint[];
  maxTrail: number;
  twinkle: boolean;
  twinklePhase: number;
  crackleAt?: number;
  crackled?: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  hue: number;
  alpha: number;
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  hue: number;
  alpha: number;
}

const FESTIVE_PALETTES: Array<[number, number]> = [
  [338, 45], // Hot Rose & Gold
  [44, 28],  // Champagne Gold & Amber
  [280, 330], // Royal Violet & Pink
  [188, 48], // Electric Cyan & Gold
  [14, 48],  // Coral Flame & Gold
  [318, 195], // Neon Magenta & Aqua
];

export const FireworksOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let shockwaves: Shockwave[] = [];
    let flashes: SkyFlash[] = [];
    const scheduledTimers: number[] = [];

    let skyDimAlpha = 0;
    let running = false;
    let rafId = 0;

    const spawnMiniCrackle = (x: number, y: number, hue: number) => {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 1.4 + Math.random() * 2.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.92,
          gravity: 0.06,
          hue: Math.random() < 0.5 ? 46 : hue,
          sat: 100,
          light: 82,
          alpha: 1,
          decay: 0.055 + Math.random() * 0.025,
          size: 1.8,
          trail: [{ x, y }],
          maxTrail: 4,
          twinkle: true,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
      flashes.push({ x, y, radius: 28, hue: 46, alpha: 0.32 });
    };

    const detonateRocket = (rocket: Rocket) => {
      const { x, y, hue, secondaryHue, shellType, scale } = rocket;

      // Sky flash & expanding shockwave ring
      flashes.push({
        x,
        y,
        radius: (shellType === 'willow' ? 230 : 185) * scale,
        hue,
        alpha: 0.42,
      });
      shockwaves.push({
        x,
        y,
        radius: 8,
        maxRadius: (shellType === 'heart' ? 115 : 95) * scale,
        hue,
        alpha: 0.72,
      });

      const sparkMultiplier = reducedMotion ? 0.45 : 1;

      if (shellType === 'heart') {
        const count = Math.floor(88 * sparkMultiplier);
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          // Parametric heart curve
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const speedScale = (0.34 + Math.random() * 0.04) * scale;
          sparks.push({
            x,
            y,
            vx: hx * speedScale,
            vy: hy * speedScale,
            drag: 0.964,
            gravity: 0.036,
            hue: i % 4 === 0 ? 46 : 338,
            sat: 100,
            light: i % 4 === 0 ? 78 : 66,
            alpha: 1,
            decay: 0.0115 + Math.random() * 0.005,
            size: 2.8,
            trail: [{ x, y }],
            maxTrail: 12,
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
          });
        }
        // Inner golden sparkle core inside the heart
        const coreCount = Math.floor(28 * sparkMultiplier);
        for (let i = 0; i < coreCount; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = (0.8 + Math.random() * 2.4) * scale;
          sparks.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.95,
            gravity: 0.045,
            hue: 45,
            sat: 100,
            light: 84,
            alpha: 1,
            decay: 0.018 + Math.random() * 0.008,
            size: 2.1,
            trail: [{ x, y }],
            maxTrail: 8,
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
          });
        }
        return;
      }

      if (shellType === 'willow') {
        const count = Math.floor(96 * sparkMultiplier);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.6 + Math.random() * 5.6) * scale;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.8,
            drag: 0.968,
            gravity: 0.088,
            hue: 40 + (Math.random() - 0.5) * 14,
            sat: 96,
            light: 72 + Math.random() * 14,
            alpha: 1,
            decay: 0.0085 + Math.random() * 0.0045,
            size: 2.4,
            trail: [{ x, y }],
            maxTrail: 18,
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
            crackleAt: Math.random() < 0.16 ? 0.34 : undefined,
          });
        }
        return;
      }

      if (shellType === 'doubleRing') {
        const outerCount = Math.floor(68 * sparkMultiplier);
        const innerCount = Math.floor(38 * sparkMultiplier);
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.06;
          const speed = (5.4 + Math.random() * 0.9) * scale;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            drag: 0.962,
            gravity: 0.052,
            hue,
            sat: 100,
            light: 66,
            alpha: 1,
            decay: 0.0125 + Math.random() * 0.005,
            size: 2.7,
            trail: [{ x, y }],
            maxTrail: 12,
            twinkle: false,
            twinklePhase: 0,
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount;
          const speed = (2.8 + Math.random() * 0.5) * scale;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            drag: 0.958,
            gravity: 0.048,
            hue: secondaryHue,
            sat: 100,
            light: 78,
            alpha: 1,
            decay: 0.0145 + Math.random() * 0.005,
            size: 2.3,
            trail: [{ x, y }],
            maxTrail: 10,
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
          });
        }
        return;
      }

      // Chrysanthemum & Crackle shells
      const isCrackle = shellType === 'crackle';
      const count = Math.floor((isCrackle ? 86 : 108) * sparkMultiplier);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radial = Math.pow(Math.random(), 0.42);
        const speed = (1.4 + radial * 5.8) * scale;
        const useSecondary = Math.random() < 0.28;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.962,
          gravity: 0.062,
          hue: (useSecondary ? secondaryHue : hue) + (Math.random() - 0.5) * 14,
          sat: 100,
          light: useSecondary ? 76 : 65,
          alpha: 1,
          decay: 0.0115 + Math.random() * 0.006,
          size: 2.2 + Math.random() * 1.1,
          trail: [{ x, y }],
          maxTrail: 13,
          twinkle: isCrackle || Math.random() < 0.35,
          twinklePhase: Math.random() * Math.PI * 2,
          crackleAt: isCrackle && Math.random() < 0.26 ? 0.38 : undefined,
        });
      }
    };

    const launchRocket = (
      xRatio: number,
      targetYRatio: number,
      shellType: ShellType,
      paletteIndex?: number,
      scale = 1
    ) => {
      const startX = width * Math.max(0.12, Math.min(0.88, xRatio + (Math.random() - 0.5) * 0.08));
      const targetX = width * Math.max(0.12, Math.min(0.88, xRatio));
      const startY = height + 12;
      const targetY = height * Math.max(0.14, Math.min(0.46, targetYRatio));
      const flightFrames = 26 + Math.random() * 10;
      const vx = (targetX - startX) / flightFrames;
      const vy = (targetY - startY) / flightFrames - 0.14 * flightFrames * 0.5;
      const palette =
        FESTIVE_PALETTES[
          paletteIndex !== undefined
            ? paletteIndex % FESTIVE_PALETTES.length
            : Math.floor(Math.random() * FESTIVE_PALETTES.length)
        ];

      rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY,
        hue: palette[0],
        secondaryHue: palette[1],
        shellType,
        scale: (width < 640 ? 0.78 : 1.0) * scale,
        trail: [{ x: startX, y: startY }],
      });
      ensureLoop();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      const hasActiveEntities =
        rockets.length > 0 || sparks.length > 0 || shockwaves.length > 0 || flashes.length > 0;

      // Subtle atmospheric night-sky backdrop fade so neon/gold fireworks pop in Light & Dark modes
      const targetDim = hasActiveEntities ? 0.34 : 0;
      skyDimAlpha += (targetDim - skyDimAlpha) * (hasActiveEntities ? 0.12 : 0.055);
      if (skyDimAlpha > 0.004) {
        const bgGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.28,
          width * 0.05,
          width * 0.5,
          height * 0.45,
          Math.max(width, height) * 0.85
        );
        bgGrad.addColorStop(0, `rgba(22, 10, 42, ${skyDimAlpha * 0.82})`);
        bgGrad.addColorStop(1, `rgba(10, 5, 24, ${skyDimAlpha})`);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Sky Flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha *= 0.86;
        if (f.alpha < 0.015) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `hsla(${f.hue}, 100%, 88%, ${f.alpha})`);
        grad.addColorStop(0.35, `hsla(${f.hue}, 100%, 62%, ${f.alpha * 0.45})`);
        grad.addColorStop(1, `hsla(${f.hue}, 100%, 50%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Shockwave Rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.18;
        sw.alpha *= 0.87;
        if (sw.alpha < 0.02) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `hsla(${sw.hue}, 100%, 78%, ${sw.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Ascending Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();

        // Spawn tiny falling golden exhaust embers behind rocket
        if (!reducedMotion && Math.random() < 0.65) {
          sparks.push({
            x: r.x + (Math.random() - 0.5) * 3,
            y: r.y,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 0.6 + Math.random() * 1.2,
            drag: 0.94,
            gravity: 0.08,
            hue: 42,
            sat: 100,
            light: 78,
            alpha: 0.78,
            decay: 0.055,
            size: 1.5,
            trail: [{ x: r.x, y: r.y }],
            maxTrail: 3,
            twinkle: false,
            twinklePhase: 0,
          });
        }

        // Draw rocket comet ribbon
        if (r.trail.length > 1) {
          for (let j = 1; j < r.trail.length; j++) {
            const frac = j / r.trail.length;
            ctx.strokeStyle = `hsla(44, 100%, ${65 + frac * 30}%, ${frac * 0.9})`;
            ctx.lineWidth = 1.2 + frac * 2.4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
            ctx.stroke();
          }
        }

        // Bright rocket nose glow
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          detonateRocket(r);
          rockets.splice(i, 1);
        }
      }

      // 4. Firework Sparks & Ribbon Trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.crackleAt !== undefined && !s.crackled && s.alpha <= s.crackleAt) {
          s.crackled = true;
          spawnMiniCrackle(s.x, s.y, s.hue);
        }

        if (s.alpha <= 0.015 || s.y > height + 40) {
          sparks.splice(i, 1);
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > s.maxTrail) s.trail.shift();

        let visAlpha = s.alpha;
        if (s.twinkle) {
          s.twinklePhase += 0.42;
          visAlpha *= 0.62 + 0.38 * Math.sin(s.twinklePhase);
        }

        // Draw glowing comet tail
        if (s.trail.length > 1) {
          const tailStart = s.trail[0];
          const grad = ctx.createLinearGradient(tailStart.x, tailStart.y, s.x, s.y);
          grad.addColorStop(0, `hsla(${s.hue}, ${s.sat}%, ${s.light}%, 0)`);
          grad.addColorStop(1, `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${visAlpha * 0.92})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = s.size * (0.55 + 0.45 * s.alpha);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let j = 1; j < s.trail.length; j++) {
            ctx.lineTo(s.trail[j].x, s.trail[j].y);
          }
          ctx.stroke();
        }

        // Hot white-tinted spark head
        ctx.fillStyle = `hsla(${s.hue}, 100%, ${Math.min(96, s.light + 22)}%, ${visAlpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.8, s.size * 0.68), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (hasActiveEntities || skyDimAlpha > 0.005) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const ensureLoop = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleRocket = (
      delayMs: number,
      xRatio: number,
      yRatio: number,
      shellType: ShellType,
      paletteIdx?: number,
      scale = 1
    ) => {
      const id = window.setTimeout(() => {
        launchRocket(xRatio, yRatio, shellType, paletteIdx, scale);
      }, delayMs);
      scheduledTimers.push(id);
    };

    const unsub = subscribeFireworks((intensity: FireworksIntensity = 'grand') => {
      if (intensity === 'standard') {
        scheduleRocket(0, 0.3, 0.28, 'chrysanthemum', 0, 1.0);
        scheduleRocket(240, 0.7, 0.25, 'doubleRing', 3, 1.0);
        scheduleRocket(520, 0.5, 0.22, 'willow', 1, 1.12);
        return;
      }

      // Grand 3-Wave Choreographed Birthday Fireworks Show (9 shells synced with fireworks-fizzle.mp3!)
      // Wave 1: Opening twin rockets
      scheduleRocket(0, 0.26, 0.28, 'chrysanthemum', 0, 1.05);
      scheduleRocket(240, 0.74, 0.25, 'doubleRing', 3, 1.05);

      // Wave 2: Center Heart Firework for Hani + colorful flankers
      scheduleRocket(760, 0.5, 0.24, 'heart', 0, 1.15);
      scheduleRocket(1180, 0.2, 0.32, 'crackle', 2, 0.98);
      scheduleRocket(1420, 0.8, 0.3, 'chrysanthemum', 5, 1.0);

      // Wave 3: Grand Finale — triple sky-filling golden willow & crackle storm!
      scheduleRocket(2040, 0.32, 0.24, 'willow', 1, 1.15);
      scheduleRocket(2180, 0.68, 0.22, 'crackle', 4, 1.12);
      scheduleRocket(2400, 0.5, 0.19, 'willow', 1, 1.28);
      scheduleRocket(2560, 0.5, 0.34, 'doubleRing', 0, 1.05);
    });

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
      scheduledTimers.forEach((id) => window.clearTimeout(id));
      unsub();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[225]"
      aria-hidden="true"
    />
  );
};
