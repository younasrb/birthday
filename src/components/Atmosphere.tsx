import React, { useEffect, useRef, useState } from 'react';
import { GUIDE_SECTION_MESSAGES } from '../data/birthdayData';
import {
  CAT_MOOD_META,
  getCatMoodState,
  setCatMood,
  subscribeCatMood,
  type CatMood,
} from '../utils/catMood';
import { playMeowSound, subscribeConfetti, triggerConfetti } from '../utils/confetti';
import { CatIllustration } from './CatSvg';
import { FireworksOverlay } from './FireworksOverlay';

interface HeartBurst {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface AtmosphereProps {
  guideActive: boolean;
  guideHidden: boolean;
  birthdayMode?: boolean;
}

const CONFETTI_COLORS = ['#ff69a2', '#ffd166', '#b794ff', '#7ce6cc', '#ff9b85', '#8cc8ff'];
const TRAIL_COLORS = ['#ff85b3', '#ffd166', '#d6b8ff', '#ffb899', '#9ee6d4', '#fff0b8'];
const PASTEL_BG_COLORS = ['#ff8ab8', '#ffd166', '#c4b0ff', '#ffb499', '#96e6d3'];
const CLICK_HEART_COLORS = ['#ff649c', '#f472b6', '#b78bfa', '#ffb347', '#ff85a2'];
const GOLD_RAIN_COLORS = ['#ffd166', '#ffe8a3', '#ff8ab8', '#d6b8ff', '#fff4cc', '#ffbfa3'];

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  const s = size * 0.6;
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 1.2, -s * 1.35, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 1.2, -s * 1.35, s * 1.4, -s * 0.1, 0, s * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const Atmosphere: React.FC<AtmosphereProps> = ({
  guideActive,
  guideHidden,
  birthdayMode = false,
}) => {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const starRainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const birthdayModeRef = useRef(birthdayMode);
  const [scrollPct, setScrollPct] = useState(0);
  const [hearts, setHearts] = useState<HeartBurst[]>([]);

  // Floating background sparkles + Vibrant Confetti & Mouse Sparkle Trail
  useEffect(() => {
    const bg = bgCanvasRef.current;
    const cf = cfCanvasRef.current;
    if (!bg || !cf) return;

    const bx = bg.getContext('2d');
    const cx = cf.getContext('2d');
    if (!bx || !cx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const resize = () => {
      bg.width = cf.width = window.innerWidth;
      bg.height = cf.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Floating dreamy pastel hearts, 4-point stars, and pearly bubbles
    const sparkles = Array.from({ length: 44 }, (_, idx) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 3.4 + 2.2,
      v: Math.random() * 0.28 + 0.12,
      p: Math.random() * 6.28,
      sway: Math.random() * 0.25 + 0.08,
      kind: idx % 3 === 0 ? 'heart' : idx % 3 === 1 ? 'star' : 'dot',
      color: PASTEL_BG_COLORS[idx % PASTEL_BG_COLORS.length],
    }));

    let bgRaf = 0;
    const animateSparkles = (t: number) => {
      bx.clearRect(0, 0, bg.width, bg.height);
      for (const s of sparkles) {
        s.y -= reducedMotion ? s.v * 0.2 : s.v;
        s.x += Math.sin(t / 1400 + s.p) * (reducedMotion ? 0.04 : s.sway);
        if (s.y < -12) {
          s.y = bg.height + 12;
          s.x = Math.random() * bg.width;
        }
        bx.globalAlpha = 0.22 + 0.26 * Math.sin(t / 760 + s.p);
        bx.fillStyle = s.color;
        if (s.kind === 'heart') {
          drawMiniHeart(bx, s.x, s.y, s.r * 1.45, Math.sin(t / 1200 + s.p) * 0.22);
        } else if (s.kind === 'star') {
          drawFourPointStar(bx, s.x, s.y, s.r * 1.2, s.r * 0.42, t / 2400 + s.p);
        } else {
          bx.beginPath();
          bx.arc(s.x, s.y, s.r * 0.55, 0, Math.PI * 2);
          bx.fill();
        }
      }
      bgRaf = requestAnimationFrame(animateSparkles);
    };
    bgRaf = requestAnimationFrame(animateSparkles);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      s: number;
      c: string;
      r: number;
    }

    interface TrailSparkle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      life: number;
      maxLife: number;
      rotation: number;
      vr: number;
      isStar: boolean;
    }

    let particles: Particle[] = [];
    let trailSparkles: TrailSparkle[] = [];
    let running = false;
    let cfRaf = 0;

    const tickOverlay = () => {
      cx.clearRect(0, 0, cf.width, cf.height);

      // Mouse-following magical sparkle trail
      if (trailSparkles.length > 0) {
        for (const sp of trailSparkles) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.025;
          sp.vx *= 0.97;
          sp.rotation += sp.vr;
          sp.life += 1;

          const progress = sp.life / sp.maxLife;
          const alpha = Math.max(0, 1 - progress * progress);
          const scale = Math.max(0.1, 1 - progress * 0.65);

          cx.save();
          cx.globalAlpha = alpha * 0.9;
          cx.fillStyle = sp.color;
          cx.shadowColor = sp.color;
          cx.shadowBlur = 8;

          if (sp.isStar) {
            drawFourPointStar(cx, sp.x, sp.y, sp.size * scale, sp.size * 0.34 * scale, sp.rotation);
          } else {
            drawMiniHeart(cx, sp.x, sp.y, sp.size * 0.9 * scale, sp.rotation * 0.35);
          }
          cx.restore();
        }
        trailSparkles = trailSparkles.filter((sp) => sp.life < sp.maxLife);
      }

      // Vibrant confetti bursts
      if (particles.length > 0) {
        cx.globalAlpha = 1;
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.3;
          p.vx *= 0.99;
          p.r += 0.2;
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.r);
          cx.fillStyle = p.c;
          cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
          cx.restore();
        }
        particles = particles.filter((p) => p.y < cf.height + 24);
      }

      if (particles.length > 0 || trailSparkles.length > 0) {
        cfRaf = requestAnimationFrame(tickOverlay);
      } else {
        running = false;
        cx.clearRect(0, 0, cf.width, cf.height);
      }
    };

    const ensureRunning = () => {
      if (!running) {
        running = true;
        cfRaf = requestAnimationFrame(tickOverlay);
      }
    };

    const unsub = subscribeConfetti((px, py, n = 140) => {
      const originX = px ?? window.innerWidth / 2;
      const originY = py ?? window.innerHeight / 2.5;
      for (let i = 0; i < n; i++) {
        particles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 14,
          vy: Math.random() * -12 - 2,
          s: Math.random() * 7 + 4,
          c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          r: Math.random() * 6,
        });
      }
      ensureRunning();
    });

    let lastX = -999;
    let lastY = -999;
    let lastSpawn = 0;

    const onTrailMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist < 7 && now - lastSpawn < 28) return;

      lastX = e.clientX;
      lastY = e.clientY;
      lastSpawn = now;

      const count = dist > 26 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        if (trailSparkles.length >= 85) trailSparkles.shift();
        trailSparkles.push({
          x: e.clientX + (Math.random() - 0.5) * 12,
          y: e.clientY + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1 - 0.3,
          size: 4.5 + Math.random() * 5,
          color: TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)],
          life: 0,
          maxLife: 34 + Math.floor(Math.random() * 24),
          rotation: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.14,
          isStar: Math.random() < 0.68,
        });
      }
      ensureRunning();
    };

    window.addEventListener('pointermove', onTrailMove, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onTrailMove);
      cancelAnimationFrame(bgRaf);
      cancelAnimationFrame(cfRaf);
      unsub();
    };
  }, []);

  // Scroll progress bar & click floating hearts
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };

    let nextId = 1;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea')) return;
      const id = nextId++;
      const color = CLICK_HEART_COLORS[id % CLICK_HEART_COLORS.length];
      setHearts((prev) => [...prev.slice(-7), { id, x: e.clientX, y: e.clientY, color }]);
      window.setTimeout(() => {
        setHearts((prev) => prev.filter((item) => item.id !== id));
      }, 1000);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const startStarRainRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    birthdayModeRef.current = birthdayMode;
    if (birthdayMode) {
      startStarRainRef.current?.();
    }
  }, [birthdayMode]);

  // Screen-wide Gold Star Rain effect during Birthday Mode
  useEffect(() => {
    const canvas = starRainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface GoldRainStar {
      x: number;
      y: number;
      size: number;
      vy: number;
      swayAmp: number;
      swayFreq: number;
      phase: number;
      rotation: number;
      vr: number;
      color: string;
      fivePoint: boolean;
      alpha: number;
    }

    const createStar = (startRandomY: boolean): GoldRainStar => ({
      x: Math.random() * canvas.width,
      y: startRandomY ? Math.random() * canvas.height : -20 - Math.random() * 140,
      size: 4.5 + Math.random() * 7.5,
      vy: reducedMotion ? 0.25 : 1.15 + Math.random() * 2.1,
      swayAmp: reducedMotion ? 0.15 : 0.4 + Math.random() * 0.9,
      swayFreq: 0.0014 + Math.random() * 0.0018,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * (reducedMotion ? 0.006 : 0.035),
      color: GOLD_RAIN_COLORS[Math.floor(Math.random() * GOLD_RAIN_COLORS.length)],
      fivePoint: Math.random() < 0.58,
      alpha: 0.65 + Math.random() * 0.35,
    });

    let stars: GoldRainStar[] = [];
    let fadeOpacity = 0;
    let raf = 0;
    let active = false;

    const tick = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (birthdayModeRef.current) {
        fadeOpacity = Math.min(1, fadeOpacity + 0.045);
        const targetCount = Math.min(82, Math.max(48, Math.floor(canvas.width / 18)));
        while (stars.length < targetCount) {
          stars.push(createStar(stars.length < targetCount * 0.45));
        }
      } else {
        fadeOpacity = Math.max(0, fadeOpacity - 0.03);
      }

      if (fadeOpacity > 0.01) {
        for (const st of stars) {
          st.y += st.vy;
          st.x += Math.sin(t * st.swayFreq + st.phase) * st.swayAmp;
          st.rotation += st.vr;

          if (st.y > canvas.height + 28) {
            if (birthdayModeRef.current) {
              Object.assign(st, createStar(false));
            } else {
              st.alpha = 0;
            }
          }

          const twinkle = 0.65 + 0.35 * Math.sin(t * 0.006 + st.phase);
          const finalAlpha = st.alpha * twinkle * fadeOpacity;
          if (finalAlpha <= 0.02) continue;

          ctx.save();
          ctx.globalAlpha = finalAlpha;
          ctx.fillStyle = st.color;
          ctx.shadowColor = '#ffd166';
          ctx.shadowBlur = 10;
          if (st.fivePoint) {
            drawFivePointStar(ctx, st.x, st.y, st.size, st.size * 0.44, st.rotation);
          } else {
            drawFourPointStar(ctx, st.x, st.y, st.size, st.size * 0.32, st.rotation);
          }
          ctx.restore();
        }
        raf = requestAnimationFrame(tick);
      } else {
        stars = [];
        active = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const ensureStart = () => {
      if (!active) {
        active = true;
        raf = requestAnimationFrame(tick);
      }
    };

    startStarRainRef.current = ensureStart;
    if (birthdayModeRef.current) {
      ensureStart();
    }

    return () => {
      startStarRainRef.current = null;
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas ref={bgCanvasRef} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <canvas
        ref={starRainCanvasRef}
        className="fixed inset-0 pointer-events-none z-[72]"
        aria-hidden="true"
      />
      <canvas ref={cfCanvasRef} className="fixed inset-0 pointer-events-none z-[220]" aria-hidden="true" />
      <FireworksOverlay />

      {/* Soft Dreamy Aurora Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div
          className="aurora-blob absolute rounded-full blur-[95px] opacity-30"
          style={{ width: '44vmax', height: '44vmax', background: 'var(--rose)', top: '-14%', left: '-10%' }}
        />
        <div
          className="aurora-blob absolute rounded-full blur-[95px] opacity-30"
          style={{
            width: '44vmax',
            height: '44vmax',
            background: 'var(--vio)',
            right: '-14%',
            top: '25%',
            animationDelay: '-7s',
          }}
        />
        <div
          className="aurora-blob absolute rounded-full blur-[95px] opacity-20"
          style={{
            width: '42vmax',
            height: '42vmax',
            background: 'var(--gold)',
            bottom: '-18%',
            left: '20%',
            animationDelay: '-13s',
          }}
        />
      </div>

      {/* Vibrant Top Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-[3px] z-[75] pointer-events-none transition-[width] duration-75"
        style={{
          width: `${scrollPct}%`,
          background: 'linear-gradient(90deg, var(--rose), var(--gold))',
        }}
      />

      {/* Click Floating Pastel Hearts & Tiny Sparkles */}
      {hearts.map((h) => (
        <span
          key={h.id}
          className="animate-heart-rise fixed pointer-events-none z-[80] text-[22px] select-none inline-flex items-start gap-0.5"
          style={{ left: h.x - 10, top: h.y - 14, color: h.color }}
          aria-hidden="true"
        >
          <span>♥</span>
          <span className="text-[11px] -mt-1" style={{ color: '#ffd166' }}>
            ✦
          </span>
        </span>
      ))}

      {/* Interactive Wandering Cat Companion */}
      {guideActive && !guideHidden && <CatGuide />}
    </>
  );
};

const CAT_CHATTER = ['Meow!', 'Purr...', 'Wah, maza aa raha hai!', 'Hani sab se best hai!'];

const FUNZONE_SCROLL_MOODS: { id: string; mood: CatMood; line: string }[] = [
  { id: 'birthday-trivia', mood: 'curious', line: 'Hmm... dekhte hain Hani ko kitni yaadein yaad hain!' },
  { id: 'compatibility-quiz', mood: 'curious', line: 'Sibling sync test! Main fingers cross kar rahi hoon!' },
  { id: 'balloon-pop-party', mood: 'surprised', line: 'Whoa! Floating balloons! Pop karo jaldi!' },
  { id: 'wish-lanterns', mood: 'sleepy', line: 'Kitni pyari starry night hai... warm glowing lanterns!' },
  { id: 'cat-dress-up', mood: 'happy', line: 'Yay! Fashion show time! Mujhe bhi crown pehnao!' },
  { id: 'affirmations', mood: 'sleepy', line: 'Itni sukoon bhari baatein... purr...' },
  { id: 'wish-tree', mood: 'happy', line: 'Wah! Wish Tree! Ek heart leaf latkao aur tap karke surprise dekho!' },
];

const CatGuide: React.FC = () => {
  const palRef = useRef<HTMLDivElement | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const [speech, setSpeech] = useState<string>('');
  const [speechVisible, setSpeechVisible] = useState(false);
  const [walking, setWalking] = useState(false);
  const [bubbleBelow, setBubbleBelow] = useState(false);
  const [bubbleAlign, setBubbleAlign] = useState<number>(50);
  const [mood, setMood] = useState<CatMood>(() => getCatMoodState().mood);
  const speechTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const speak = (text: string, ms = 3200) => {
    setSpeech(text);
    setSpeechVisible(true);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => {
      setSpeechVisible(false);
    }, ms);
  };

  // Subscribe to shared Cat Mood updates from FunZone activities
  useEffect(() => {
    let lastTimestamp = getCatMoodState().updatedAt;
    const unsub = subscribeCatMood((state) => {
      setMood(state.mood);
      if (state.line && state.updatedAt !== lastTimestamp) {
        lastTimestamp = state.updatedAt;
        speak(state.line, 3000);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const welcomeTimer = window.setTimeout(() => {
      speak('Meow! Main tumhari birthday companion hoon! Mujhe tap karo!', 4200);
    }, 450);

    let px = 24;
    let py = Math.max(120, window.innerHeight - 130);
    let tx = px;
    let ty = py;
    let dir = 1;
    let prevWalk = false;
    let lastSection = '';
    let lastFunSubsection = '';

    const resetIdleSleep = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (getCatMoodState().mood === 'neutral') {
          setCatMood('sleepy', { line: 'Zzz... chhota sa cat nap le rahi hoon...' });
        }
      }, 28000);
    };
    resetIdleSleep();

    const aim = (x: number, y: number, isTouch: boolean) => {
      tx = Math.max(8, Math.min(window.innerWidth - 72, isTouch ? x - 32 : x + 28));
      ty = Math.max(70, Math.min(window.innerHeight - 84, isTouch ? y - 74 : y + 28));
    };

    const onMove = (e: PointerEvent) => {
      aim(e.clientX, e.clientY, e.pointerType === 'touch');
      resetIdleSleep();
    };
    const onDown = (e: PointerEvent) => {
      aim(e.clientX, e.clientY, e.pointerType === 'touch');
      resetIdleSleep();
      if (Math.random() < 0.16) {
        speak(CAT_CHATTER[Math.floor(Math.random() * CAT_CHATTER.length)], 1800);
      }
    };

    const onScroll = () => {
      resetIdleSleep();

      // Check FunZone sub-activities first for nuanced mood shifts
      let activeFunSub = '';
      for (const item of FUNZONE_SCROLL_MOODS) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.55 && rect.bottom > window.innerHeight * 0.2) {
            activeFunSub = item.id;
          }
        }
      }

      if (activeFunSub && activeFunSub !== lastFunSubsection) {
        lastFunSubsection = activeFunSub;
        const foundSub = FUNZONE_SCROLL_MOODS.find((f) => f.id === activeFunSub);
        if (foundSub) {
          setCatMood(foundSub.mood, { line: foundSub.line });
        }
      } else if (!activeFunSub && lastFunSubsection) {
        lastFunSubsection = '';
      }

      // Main page sections
      let current = 'hero';
      for (const item of GUIDE_SECTION_MESSAGES) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.42) {
          current = item.id;
        }
      }
      if (current !== lastSection) {
        lastSection = current;
        if (!activeFunSub) {
          const found = GUIDE_SECTION_MESSAGES.find((g) => g.id === current);
          if (found) speak(found.text, 3400);
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0;
    const loop = () => {
      const dx = tx - px;
      const dy = ty - py;
      px += dx * 0.08;
      py += dy * 0.08;

      const isMoving = Math.hypot(dx, dy) > 6;
      if (isMoving !== prevWalk) {
        prevWalk = isMoving;
        setWalking(isMoving);
      }
      if (Math.abs(dx) > 3) dir = dx > 0 ? 1 : -1;

      if (palRef.current) {
        palRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
      if (svgWrapRef.current) {
        svgWrapRef.current.style.transform = `scaleX(${dir})`;
      }

      setBubbleBelow(py < 110);
      setBubbleAlign(px < 120 ? 0 : px > window.innerWidth - 200 ? 100 : 50);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      window.clearTimeout(welcomeTimer);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const moodMeta = CAT_MOOD_META[mood];

  return (
    <div
      ref={palRef}
      className="fixed left-0 top-0 w-16 z-[85] pointer-events-none will-change-transform"
      aria-hidden="true"
    >
      <div
        className={`absolute w-max max-w-[205px] px-3.5 py-2 rounded-2xl text-[12px] font-semibold leading-snug text-center shadow-lg transition-all duration-300 ${
          bubbleBelow ? 'top-[calc(100%+6px)] origin-top' : 'bottom-[calc(100%+6px)] origin-bottom'
        } ${speechVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        style={{
          left: `${bubbleAlign}%`,
          transform: `translateX(-${bubbleAlign}%)`,
          background: 'var(--card-strong)',
          color: 'var(--ink)',
          border: '1.5px solid color-mix(in srgb, var(--rose) 32%, var(--line))',
        }}
      >
        {speech}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          playMeowSound();
          triggerConfetti(e.clientX, e.clientY, 40);
          setCatMood('happy', {
            line: CAT_CHATTER[Math.floor(Math.random() * CAT_CHATTER.length)],
            durationMs: 4200,
          });
        }}
        aria-label="Pet cat companion for a playful meow"
        className={`pointer-events-auto cursor-pointer bg-transparent border-0 p-0 block w-16 focus-visible:outline-none ${
          walking ? 'animate-cat-walk' : ''
        }`}
      >
        <div ref={svgWrapRef} className="drop-shadow-[0_10px_14px_rgba(59,31,63,0.22)]">
          <CatIllustration color="#f4a259" withHat mood={mood} className="w-16 block" />
        </div>
        {mood !== 'neutral' && (
          <span
            className="animate-pop-in mt-0.5 inline-block px-2 py-[1px] rounded-full text-[9px] font-semibold tracking-wider uppercase shadow-xs"
            style={{
              background: 'var(--card-strong)',
              color: moodMeta.accent,
              border: '1px solid var(--line)',
            }}
          >
            {moodMeta.label}
          </span>
        )}
      </button>
    </div>
  );
};
