import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  BALLOON_WISHES,
  BIRTHDAY_TERMS,
  BIRTHDAY_TRIVIA_QUESTIONS,
  CAT_FAMILY,
  COMPATIBILITY_QUIZ_QUESTIONS,
  COUPONS,
  DAILY_AFFIRMATIONS,
  DARES,
  DODGE_TAUNTS,
  LANTERN_WISHES,
  LIE_DETECTOR_RESULTS,
  REPORT_CARD,
  ROASTS,
} from '../data/birthdayData';
import { setCatMood } from '../utils/catMood';
import { playPopSound, triggerConfetti } from '../utils/confetti';
import { CatIllustration, type CatAccessory } from './CatSvg';
import { WishTreeSection } from './WishTreeSection';

type FunTab = 'tang' | 'games' | 'quizzes' | 'sky' | 'extras';

const COUPON_STORAGE_KEY = 'hani_coupons_v1';

interface FunZoneProps {
  onActivityComplete?: (activityName: string) => void;
  isNextUnlocked?: boolean;
}

export const FunZone: React.FC<FunZoneProps> = ({
  onActivityComplete,
  isNextUnlocked = true,
}) => {
  const [activeTab, setActiveTab] = useState<FunTab>('tang');
  const [completedTabs, setCompletedTabs] = useState<Record<string, boolean>>({});

  const markActivityDone = (tabKey: FunTab, label: string) => {
    setCompletedTabs((prev) => (prev[tabKey] ? prev : { ...prev, [tabKey]: true }));
    if (!isNextUnlocked) {
      onActivityComplete?.(label);
    }
  };

  const tabMeta: { id: FunTab; label: string }[] = [
    { id: 'tang', label: 'Tang Karai' },
    { id: 'games', label: 'Games & Pop' },
    { id: 'quizzes', label: 'Quizzes' },
    { id: 'sky', label: 'Sky & Wishes' },
    { id: 'extras', label: 'Cats & Coupons' },
  ];

  const handleTabClick = (tabId: FunTab) => {
    setActiveTab(tabId);
    if (tabId === 'tang') {
      setCatMood('surprised', {
        line: 'Hehe, tang karai shuru! Dekhte hain kya hota hai!',
        durationMs: 5000,
      });
    } else if (tabId === 'games') {
      setCatMood('curious', {
        line: 'Games time! Balloons phodo aur billiyan pakdo!',
        durationMs: 5000,
      });
    } else if (tabId === 'quizzes') {
      setCatMood('curious', {
        line: 'Memory test! Dekhte hain Hani ko kitna yaad hai!',
        durationMs: 5000,
      });
    } else if (tabId === 'sky') {
      setCatMood('happy', {
        line: 'Lanterns aur Wish Tree — kitna khoobsurat hai!',
        durationMs: 5000,
      });
    } else {
      setCatMood('happy', {
        line: 'Cat dress-up, coupons aur treats! Mera hissa bhi rakhna!',
        durationMs: 5000,
      });
    }
  };

  return (
    <section
      id="fun"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Masti zone
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Fun Zone
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Apni pasand ka koi bhi tab kholo aur khelo — sab games aur surprises khule hue hain!
      </p>

      {/* Clean Open 5-Tab Playground Bar (Zero Frustrating Locks) */}
      <div
        id="fun-tabs"
        className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full mt-7 shadow-xs"
        style={{ background: 'var(--card)', border: '1px solid var(--line)' }}
      >
        {tabMeta.map((tab) => {
          const isActive = activeTab === tab.id;
          const isDone = Boolean(completedTabs[tab.id]);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab.id)}
              className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                isActive
                  ? 'text-white shadow-[0_8px_20px_rgba(232,70,124,0.28)]'
                  : 'opacity-80 hover:opacity-100'
              }`}
              style={
                isActive
                  ? { background: 'linear-gradient(100deg, var(--rose), var(--vio))' }
                  : { background: 'transparent', color: 'var(--ink)' }
              }
            >
              {isDone && (
                <CheckCircle2
                  className="w-3.5 h-3.5"
                  style={{ color: isActive ? '#fff' : '#16a085' }}
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Playground Tab Content — Crisp, Fast, Zero Scroll Bloat */}
      <div className="mt-10 space-y-14">
        {activeTab === 'tang' && (
          <TangKaraiPane
            onRoastDone={() => markActivityDone('tang', 'Tang Karai')}
            onBestBhaiDone={() => markActivityDone('tang', 'Best Bhai')}
            onLieDetectorDone={() => markActivityDone('tang', 'Lie Detector')}
          />
        )}

        {activeTab === 'games' && (
          <>
            <GamesPane
              onBalloonDone={() => markActivityDone('games', 'Balloon Pop')}
              onDareDone={() => markActivityDone('games', 'Birthday Dare')}
            />
            <FloatingBalloonPopSection
              onCountChange={(count) => {
                if (count >= 1) markActivityDone('games', 'Floating Balloon Pop');
              }}
            />
          </>
        )}

        {activeTab === 'quizzes' && (
          <>
            <BirthdayTriviaSection
              onComplete={() => markActivityDone('quizzes', 'Birthday Trivia')}
            />
            <BirthdayCompatibilityQuizSection
              onComplete={() => markActivityDone('quizzes', 'Compatibility Quiz')}
            />
          </>
        )}

        {activeTab === 'sky' && (
          <>
            <WishLanternsSection
              onCountChange={(count) => {
                if (count >= 1) markActivityDone('sky', 'Wish Lanterns');
              }}
            />
            <WishTreeSection
              onProgressChange={(progress) => {
                if (progress.hung || progress.tapped) {
                  markActivityDone('sky', 'Wish Tree');
                }
              }}
            />
            <DailyAffirmationsSection
              onReadCountChange={(count) => {
                if (count >= 1) markActivityDone('sky', 'Daily Affirmations');
              }}
            />
          </>
        )}

        {activeTab === 'extras' && (
          <>
            <CatDressUpSection
              onTryCountChange={(count) => {
                if (count >= 1) markActivityDone('extras', 'Cat Dress-Up');
              }}
            />
            <ExtrasPane
              onCouponDone={() => markActivityDone('extras', 'Special Coupons')}
              onLoveMeterDone={() => markActivityDone('extras', 'Love Meter')}
            />
          </>
        )}
      </div>
    </section>
  );
};

/* =========================================================
   FLOATING SCREEN BALLOONS POP PARTY
   ========================================================= */
interface RisingBalloon {
  id: number;
  xVw: number;
  color: string;
  size: number;
  durationSec: number;
  swayDelay: number;
}

interface SparkleBurstItem {
  id: number;
  x: number;
  y: number;
  color: string;
  particles: { dx: number; dy: number; size: number; color: string }[];
}

const PARTY_BALLOON_COLORS = [
  '#ff4d8d',
  '#7b5cff',
  '#ffb300',
  '#29c7ac',
  '#ff7a59',
  '#4dabff',
  '#e8467c',
  '#c084fc',
];

const SPARKLE_BURST_COLORS = ['#ffd166', '#ff7aa8', '#ffffff', '#b892ff', '#52c6c2'];

const FloatingBalloonPopSection: React.FC<{ onCountChange?: (count: number) => void }> = ({
  onCountChange,
}) => {
  const [balloons, setBalloons] = useState<RisingBalloon[]>([]);
  const [bursts, setBursts] = useState<SparkleBurstItem[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);
  const [autoFloat, setAutoFloat] = useState(false);
  const nextBalloonIdRef = useRef(1);
  const nextBurstIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const spawnOneBalloon = (customX?: number) => {
    const id = nextBalloonIdRef.current++;
    const durationSec = 7.2 + Math.random() * 3.8;
    const newBalloon: RisingBalloon = {
      id,
      xVw: customX ?? 8 + Math.random() * 84,
      color: PARTY_BALLOON_COLORS[Math.floor(Math.random() * PARTY_BALLOON_COLORS.length)],
      size: 56 + Math.round(Math.random() * 18),
      durationSec,
      swayDelay: Math.random() * 2.5,
    };

    setBalloons((prev) => [...prev.slice(-18), newBalloon]);

    const cleanup = window.setTimeout(() => {
      setBalloons((prev) => prev.filter((b) => b.id !== id));
    }, durationSec * 1000 + 200);
    timersRef.current.push(cleanup);
  };

  useEffect(() => {
    if (!autoFloat) return;
    spawnOneBalloon();
    const iv = window.setInterval(() => {
      spawnOneBalloon();
    }, 850);
    return () => window.clearInterval(iv);
  }, [autoFloat]);

  const launchWave = () => {
    setCatMood('surprised', {
      line: 'Whoa! Itne saare colorful balloons aa rahe hain!',
      durationMs: 5500,
    });
    const slots = [12, 24, 36, 48, 60, 72, 84, 30, 56, 78];
    slots.forEach((slot, idx) => {
      const t = window.setTimeout(() => {
        spawnOneBalloon(slot + (Math.random() * 6 - 3));
      }, idx * 240);
      timersRef.current.push(t);
    });
  };

  const handlePopBalloon = (
    balloon: RisingBalloon,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    playPopSound();

    // Remove popped balloon immediately
    setBalloons((prev) => prev.filter((b) => b.id !== balloon.id));

    // Spawn small sparkle burst at exact click coordinates
    const burstId = nextBurstIdRef.current++;
    const particles = Array.from({ length: 12 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() * 0.35 - 0.175);
      const dist = 28 + Math.random() * 44;
      return {
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist),
        size: 8 + Math.round(Math.random() * 7),
        color:
          i % 3 === 0
            ? balloon.color
            : SPARKLE_BURST_COLORS[i % SPARKLE_BURST_COLORS.length],
      };
    });

    setBursts((prev) => [
      ...prev,
      { id: burstId, x: e.clientX, y: e.clientY, color: balloon.color, particles },
    ]);

    const burstCleanup = window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== burstId));
    }, 640);
    timersRef.current.push(burstCleanup);

    const nextPopped = poppedCount + 1;
    setPoppedCount(nextPopped);
    if (nextPopped % 5 === 0) {
      setCatMood('happy', {
        line: 'Wah Hani! Balloon pop champion ban gayi!',
        durationMs: 4500,
      });
    } else {
      setCatMood('surprised', {
        line: nextPopped === 1 ? 'POP! Meow, chonk gayi main!' : undefined,
        durationMs: 3600,
      });
    }
    onCountChange?.(nextPopped);
    if (nextPopped % 10 === 0) {
      triggerConfetti(e.clientX, e.clientY, 70);
    }
  };

  return (
    <div
      id="balloon-pop-party"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      {/* Full-Viewport Floating Balloons & Sparkle Bursts Overlay */}
      {(balloons.length > 0 || bursts.length > 0) && (
        <div
          className="fixed inset-0 z-[125] pointer-events-none overflow-hidden"
          aria-live="polite"
        >
          {balloons.map((b) => (
            <div
              key={b.id}
              className="animate-screen-balloon absolute -bottom-36"
              style={{
                left: `${b.xVw}vw`,
                animationDuration: `${b.durationSec}s`,
              }}
            >
              <div
                className="animate-lantern-sway"
                style={{ animationDelay: `${b.swayDelay}s` }}
              >
                <button
                  type="button"
                  onClick={(e) => handlePopBalloon(b, e)}
                  aria-label="Pop floating birthday balloon"
                  className="pointer-events-auto group relative bg-transparent border-0 p-1 cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full"
                >
                  {/* Glossy Balloon Body */}
                  <span
                    className="block rounded-[50%_50%_47%_47%] shadow-[inset_-8px_-10px_16px_rgba(0,0,0,0.18),0_12px_24px_rgba(59,31,63,0.2)]"
                    style={{
                      width: `${b.size}px`,
                      height: `${Math.round(b.size * 1.2)}px`,
                      background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.72), transparent 42%), ${b.color}`,
                    }}
                  />
                  {/* Balloon Knot */}
                  <span
                    className="block w-2.5 h-2 mx-auto -mt-[2px] rounded-b-sm"
                    style={{ background: b.color }}
                  />
                  {/* Wavy Ribbon String */}
                  <svg
                    viewBox="0 0 16 42"
                    className="w-4 h-10 mx-auto -mt-0.5 opacity-60 pointer-events-none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 0 Q13 10 8 20 T8 42"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      style={{ color: 'var(--ink)' }}
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}

          {/* Radial Sparkle Pop Bursts */}
          {bursts.map((burst) => (
            <div
              key={burst.id}
              className="fixed pointer-events-none"
              style={{ left: burst.x, top: burst.y }}
              aria-hidden="true"
            >
              {burst.particles.map((p, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="animate-pop-sparkle absolute"
                  style={
                    {
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      '--dx': `${p.dx}px`,
                      '--dy': `${p.dy}px`,
                    } as React.CSSProperties
                  }
                >
                  <path
                    d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z"
                    fill={p.color}
                  />
                </svg>
              ))}
            </div>
          ))}
        </div>
      )}

      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Screen pop party
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Floating Balloon Pop
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Screen ke neeche se colorful balloons upar aayenge — unhein click karke pop karo aur
        sparkles + pop sound enjoy karo!
      </p>

      <div
        className="paper-card rounded-3xl max-w-[620px] mx-auto mt-8 px-6 py-8 sm:px-9"
        style={{ background: 'var(--card-strong)' }}
      >
        <div className="flex items-center justify-center gap-6 text-sm sm:text-base tabular-nums mb-6">
          <span>
            Balloons Popped:{' '}
            <strong className="font-display text-2xl" style={{ color: 'var(--rose)' }}>
              {poppedCount}
            </strong>
          </span>
          <span aria-hidden="true" style={{ color: 'var(--line)' }}>
            |
          </span>
          <span>
            Floating Now:{' '}
            <strong className="font-display text-2xl" style={{ color: 'var(--gold)' }}>
              {balloons.length}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={launchWave}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            Release Balloons
          </button>

          <button
            type="button"
            onClick={() => setAutoFloat((on) => !on)}
            className="btn-ghost rounded-full px-6 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
            style={
              autoFloat
                ? {
                    borderColor: 'var(--rose)',
                    color: 'var(--rose)',
                  }
                : undefined
            }
          >
            {autoFloat ? 'Stop Auto Float' : 'Continuous Balloons'}
          </button>
        </div>

        <p className="mt-4 text-xs" style={{ color: 'var(--muted)' }}>
          Har 10 balloons pop karne par bonus birthday confetti shower milega!
        </p>
      </div>
    </div>
  );
};

/* =========================================================
   BIRTHDAY COMPATIBILITY QUIZ & 'ULTIMATE BESTIE' CERTIFICATE
   ========================================================= */
const ULTIMATE_BESTIE_KEY = 'hani_ultimate_bestie_cert_v1';
const QUESTION_TIME_LIMIT_SEC = 30;

const BirthdayCompatibilityQuizSection: React.FC<{ onComplete?: () => void }> = ({
  onComplete,
}) => {
  const [unlockedCert, setUnlockedCert] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ULTIMATE_BESTIE_KEY) === 'unlocked';
    } catch {
      return false;
    }
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  // 30-second per-question countdown timer state
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT_SEC);
  const [timedOut, setTimedOut] = useState(false);
  const [attemptKey, setAttemptKey] = useState(0);
  const [isQuizInView, setIsQuizInView] = useState(false);
  const quizSectionRef = useRef<HTMLDivElement | null>(null);

  const total = COMPATIBILITY_QUIZ_QUESTIONS.length;
  const currentQ = COMPATIBILITY_QUIZ_QUESTIONS[stepIdx];
  const answered = selectedIdx !== null;
  const isRight = answered && selectedIdx === currentQ.correctIndex;
  const compatibilityPct = Math.round((correctCount / total) * 100);
  const perfectScore = correctCount === total;
  const isUrgent = !answered && !timedOut && timeLeft <= 8;

  // Only tick the 30-second countdown while Hani is actually viewing the quiz
  useEffect(() => {
    const el = quizSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsQuizInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsQuizInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 1-second countdown interval
  useEffect(() => {
    if (done || answered || timedOut || !isQuizInView) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [done, answered, timedOut, isQuizInView, stepIdx, attemptKey]);

  // React via Cat Companion when time is running low (8s) or runs out (0s)
  useEffect(() => {
    if (done || answered || !isQuizInView) return;

    if (timeLeft === 8 && !timedOut) {
      setCatMood('surprised', {
        line: 'Jaldi karo Hani! Sirf 8 seconds bache hain!',
        durationMs: 3600,
      });
    } else if (timeLeft === 0 && !timedOut) {
      setTimedOut(true);
      setCatMood('sleepy', {
        line: 'Zzz... itna wait kara diya, main so gaya! Question dobara shuru karo!',
        durationMs: 9000,
      });
    }
  }, [timeLeft, done, answered, timedOut, isQuizInView]);

  const handleAnswer = (optIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (answered || timedOut) return;
    setSelectedIdx(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setCorrectCount((c) => c + 1);
      triggerConfetti(e.clientX, e.clientY, 45);
      setCatMood('happy', {
        line: '100% sync! Bilkul sahi jawab!',
        durationMs: 4200,
      });
    } else {
      setCatMood('curious', {
        line: 'Hmm, close tha! Agla pakka sahi hoga!',
        durationMs: 4200,
      });
    }
  };

  const handleRestartQuestion = () => {
    setTimedOut(false);
    setSelectedIdx(null);
    setTimeLeft(QUESTION_TIME_LIMIT_SEC);
    setAttemptKey((k) => k + 1);
    setCatMood('curious', {
      line: 'Yay! Jaag gaya! Ab 30 seconds mein jaldi jawab do!',
      durationMs: 3800,
    });
  };

  const handleNextStep = () => {
    if (stepIdx + 1 < total) {
      setStepIdx((i) => i + 1);
      setSelectedIdx(null);
      setTimedOut(false);
      setTimeLeft(QUESTION_TIME_LIMIT_SEC);
      setCatMood('curious');
    } else {
      setDone(true);
      onComplete?.();
      if (correctCount === total) {
        setUnlockedCert(true);
        setCatMood('happy', {
          line: 'Woohoo! Ultimate Bestie certificate mil gaya!',
          durationMs: 7000,
        });
        try {
          localStorage.setItem(ULTIMATE_BESTIE_KEY, 'unlocked');
        } catch {
          // ignore storage errors
        }
        triggerConfetti(window.innerWidth * 0.28, window.innerHeight * 0.42, 100);
        window.setTimeout(() => {
          triggerConfetti(window.innerWidth * 0.72, window.innerHeight * 0.38, 100);
        }, 260);
        window.setTimeout(() => {
          triggerConfetti(window.innerWidth * 0.5, window.innerHeight * 0.32, 120);
        }, 540);
      } else {
        setCatMood('curious', {
          line: 'Ek aur try do, 5/5 pakka banega!',
          durationMs: 5000,
        });
      }
    }
  };

  const handleReset = () => {
    setStepIdx(0);
    setSelectedIdx(null);
    setCorrectCount(0);
    setDone(false);
    setTimedOut(false);
    setTimeLeft(QUESTION_TIME_LIMIT_SEC);
    setAttemptKey((k) => k + 1);
  };

  return (
    <div
      id="compatibility-quiz"
      ref={quizSectionRef}
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Sibling sync test
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Birthday Compatibility Quiz
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Hamari shared memories ke 5 sawaal — har sawaal ke liye{' '}
        <strong style={{ color: 'var(--ink)' }}>30 seconds</strong> hain! Saare 5 sahi jawab do aur
        apna <strong style={{ color: 'var(--rose)' }}>Ultimate Bestie</strong> certificate unlock
        karo!
      </p>

      <div
        className="paper-card rounded-3xl max-w-[660px] mx-auto mt-8 p-6 sm:p-9 text-left"
        style={{ background: 'var(--card-strong)' }}
      >
        {/* Top Meter & Compatibility Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium mb-2.5 tabular-nums">
          <span style={{ color: 'var(--muted)' }}>
            {done ? 'Compatibility Result' : `Question ${stepIdx + 1} of ${total}`}
          </span>

          <div className="inline-flex items-center gap-3">
            {!done && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isUrgent ? 'animate-pulse' : ''
                }`}
                style={{
                  background: timedOut
                    ? 'rgba(109, 114, 195, 0.16)'
                    : isUrgent
                      ? 'rgba(232, 70, 124, 0.16)'
                      : 'var(--surface)',
                  color: timedOut
                    ? '#6d72c3'
                    : isUrgent
                      ? 'var(--rose)'
                      : 'var(--ink)',
                  border: `1px solid ${
                    timedOut
                      ? 'rgba(109, 114, 195, 0.45)'
                      : isUrgent
                        ? 'var(--rose)'
                        : 'var(--line)'
                  }`,
                }}
                aria-live="polite"
              >
                <Clock className="w-3.5 h-3.5" />
                {timedOut ? 'Time Up · Zzz' : `${timeLeft}s left`}
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <span style={{ color: 'var(--rose)' }}>Match: {compatibilityPct}%</span>
              {unlockedCert && (
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: 'var(--gold)' }}
                >
                  · <Sparkles className="w-3.5 h-3.5" /> Ultimate Bestie
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Quiz Progress Bar */}
        <div
          className="h-2.5 rounded-full overflow-hidden mb-2"
          style={{ background: 'var(--surface)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: `${done ? 100 : Math.round(((stepIdx + (answered ? 1 : 0)) / total) * 100)}%`,
              background: 'linear-gradient(90deg, var(--rose), var(--vio), var(--gold))',
            }}
          />
        </div>

        {/* 30-Second Question Countdown Bar */}
        {!done && (
          <div
            className="h-1.5 rounded-full overflow-hidden mb-6"
            style={{ background: 'var(--surface)' }}
            aria-label={`Question timer: ${timeLeft} seconds remaining`}
          >
            <div
              className="h-full rounded-full transition-[width] duration-500 ease-linear"
              style={{
                width: `${Math.round((timeLeft / QUESTION_TIME_LIMIT_SEC) * 100)}%`,
                background: timedOut
                  ? '#6d72c3'
                  : isUrgent
                    ? 'var(--rose)'
                    : 'linear-gradient(90deg, #29c7ac, var(--gold))',
              }}
            />
          </div>
        )}

        {!done ? (
          <div key={`${currentQ.id}-${attemptKey}`} className="animate-pop-in">
            <h4 className="font-display text-xl sm:text-2xl font-semibold leading-snug mb-5">
              {currentQ.question}
            </h4>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQ.options.map((opt, idx) => {
                const isChosen = selectedIdx === idx;
                const isCorrectOpt = idx === currentQ.correctIndex;
                const locked = answered || timedOut;

                let borderColor = 'var(--line)';
                let bg = 'var(--surface)';
                let color = 'var(--ink)';

                if (answered) {
                  if (isCorrectOpt) {
                    borderColor = '#29c7ac';
                    bg = 'rgba(41, 199, 172, 0.14)';
                  } else if (isChosen) {
                    borderColor = 'var(--rose)';
                    bg = 'rgba(232, 70, 124, 0.12)';
                  } else {
                    color = 'var(--muted)';
                  }
                } else if (timedOut) {
                  color = 'var(--muted)';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={locked}
                    onClick={(e) => handleAnswer(idx, e)}
                    className={`w-full rounded-2xl px-4 py-3.5 text-left text-sm sm:text-[15px] font-medium flex items-center justify-between gap-3 transition-all ${
                      locked
                        ? 'cursor-not-allowed opacity-75'
                        : 'cursor-pointer hover:-translate-y-0.5'
                    }`}
                    style={{
                      background: bg,
                      color,
                      border: `1.5px solid ${borderColor}`,
                    }}
                  >
                    <span>{opt}</span>
                    {answered && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                    )}
                    {answered && isChosen && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 shrink-0" style={{ color: 'var(--rose)' }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Time's Up! Sleeping Cat Companion Reaction + Required Restart */}
            {timedOut && !answered && (
              <div
                className="animate-pop-in mt-6 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left"
                style={{
                  background: 'rgba(109, 114, 195, 0.11)',
                  border: '1.5px dashed rgba(109, 114, 195, 0.5)',
                }}
              >
                <div className="w-20 shrink-0 drop-shadow-[0_8px_14px_rgba(109,114,195,0.22)]">
                  <CatIllustration color="#d98a4e" mood="sleepy" withHat />
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className="block text-[11px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: '#6d72c3' }}
                  >
                    Time&apos;s Up · Zzz...
                  </span>
                  <h5 className="font-display text-lg sm:text-xl font-semibold mt-0.5">
                    Cat companion intezaar karte karte so gaya!
                  </h5>
                  <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                    30 seconds khatam ho gaye, Hani! Aage badhne ke liye is sawaal ko dobara shuru
                    karo aur jaldi jawab do.
                  </p>
                  <button
                    type="button"
                    onClick={handleRestartQuestion}
                    className="btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm font-medium mt-3.5 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restart Question (30s)
                  </button>
                </div>
              </div>
            )}

            {answered && (
              <div
                className="animate-pop-in mt-5 rounded-2xl px-4 py-3.5 text-sm leading-relaxed"
                style={{
                  background: isRight
                    ? 'rgba(41, 199, 172, 0.1)'
                    : 'rgba(232, 70, 124, 0.09)',
                  border: `1px solid ${isRight ? 'rgba(41, 199, 172, 0.35)' : 'var(--line)'}`,
                }}
              >
                <strong
                  className="block text-xs uppercase tracking-[0.16em] mb-1"
                  style={{ color: isRight ? '#16a085' : 'var(--rose)' }}
                >
                  {isRight ? '100% Sync! Sahi jawab!' : 'Close! Hamari asal memory ye thi:'}
                </strong>
                <span style={{ color: 'var(--ink)' }}>{currentQ.memoryNote}</span>
              </div>
            )}

            {answered && (
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {stepIdx + 1 < total ? 'Next Question' : 'Reveal Compatibility'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : perfectScore ? (
          /* Animated 'Ultimate Bestie' Certificate Reveal (5/5 Correct) */
          <div className="text-center">
            <div
              className="animate-cert-unfurl relative rounded-2xl p-1.5 overflow-hidden shadow-[0_22px_50px_rgba(232,70,124,0.24)]"
              style={{
                background: 'linear-gradient(135deg, #ffd166 0%, #e8467c 50%, #7b5cff 100%)',
              }}
            >
              {/* Sweeping Gold Foil Shimmer */}
              <div
                className="animate-cert-shimmer pointer-events-none absolute inset-y-0 w-1/3 opacity-35"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)',
                }}
                aria-hidden="true"
              />

              <div
                className="relative rounded-[12px] px-5 py-7 sm:px-8 sm:py-9 text-center"
                style={{ background: 'var(--card-strong)' }}
              >
                <div
                  className="rounded-xl px-4 py-6 sm:px-7 sm:py-8 relative"
                  style={{ border: '1.5px dashed var(--gold)' }}
                >
                  {/* Animated Wax Seal Stamp */}
                  <div
                    className="animate-cert-seal absolute -top-5 -right-3 sm:-top-6 sm:-right-4 w-16 h-16 sm:w-18 sm:h-18 rounded-full grid place-items-center text-white font-display font-bold shadow-[0_10px_24px_rgba(194,136,40,0.45)]"
                    style={{
                      background: 'radial-gradient(circle at 30% 25%, #ffe699, #c28828 75%)',
                      border: '2px solid #fff3c4',
                    }}
                    aria-label="100 percent perfect score gold seal"
                  >
                    <div className="leading-none text-center">
                      <span className="block text-sm sm:text-base text-amber-950 font-bold">100%</span>
                      <span className="block text-[8px] uppercase tracking-widest text-amber-950/80">
                        Verified
                      </span>
                    </div>
                  </div>

                  <p
                    className="text-[11px] font-semibold tracking-[0.26em] uppercase"
                    style={{ color: 'var(--gold)' }}
                  >
                    Official Birthday Certificate
                  </p>

                  <h4 className="font-display text-3xl sm:text-5xl font-bold mt-2 hero-gradient-text">
                    Ultimate Bestie
                  </h4>

                  <p className="mt-2 text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                    Proudly Presented To
                  </p>

                  <div
                    className="font-display italic text-2xl sm:text-3xl font-semibold mt-1"
                    style={{ color: 'var(--rose)' }}
                  >
                    Hani
                  </div>

                  <p
                    className="mt-3.5 text-sm sm:text-[15px] leading-relaxed max-w-md mx-auto"
                    style={{ color: 'var(--muted)' }}
                  >
                    5 out of 5 bilkul sahi jawab! Har memory, har chai wali shaam aur har inside joke
                    yaad rakhne par tumhein officially <strong style={{ color: 'var(--ink)' }}>Ultimate Bestie</strong> ka khitab milta hai.
                  </p>

                  <div
                    className="mt-6 pt-5 flex flex-wrap items-center justify-between gap-4 text-xs"
                    style={{ borderTop: '1px solid var(--line)', color: 'var(--muted)' }}
                  >
                    <div className="text-left">
                      <span className="block font-display italic text-sm" style={{ color: 'var(--ink)' }}>
                        Tumhara Bhai
                      </span>
                      <span>Signed with love</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--rose)' }}>
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>5 / 5 Perfect Score</span>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="block font-display italic text-sm" style={{ color: 'var(--ink)' }}>
                        15 December
                      </span>
                      <span>Forever Valid</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="btn-ghost rounded-full px-7 py-3 text-sm font-medium mt-6 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Quiz Dobara Khelo
            </button>
          </div>
        ) : (
          /* Below 5/5 Score Encouragement */
          <div className="animate-pop-in text-center py-3">
            <div
              className="font-display text-5xl sm:text-6xl font-bold tabular-nums hero-gradient-text"
            >
              {compatibilityPct}%
            </div>
            <h4 className="font-display text-2xl sm:text-3xl font-semibold mt-2">
              {correctCount} / {total} Sahi Jawab!
            </h4>
            <p
              className="mt-2.5 text-sm sm:text-base max-w-md mx-auto leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              Bohot qareeb ho, Hani!{' '}
              <strong style={{ color: 'var(--rose)' }}>Ultimate Bestie</strong> certificate unlock
              karne ke liye saare 5/5 sahi jawab chahiye — ek aur try do!
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn-primary rounded-full px-8 py-3 text-sm font-medium mt-6 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Try Again for 5/5
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   WISH LANTERNS — INTERACTIVE NIGHT SKY
   ========================================================= */
interface FloatingLantern {
  id: number;
  xPct: number;
  wish: string;
  durationSec: number;
  hue: 'gold' | 'rose' | 'peach';
  scale: number;
}

const NIGHT_STARS: { left: number; top: number; size: number; delay: number }[] = [
  { left: 7, top: 14, size: 2, delay: 0.2 },
  { left: 14, top: 28, size: 1.5, delay: 1.1 },
  { left: 21, top: 11, size: 2.5, delay: 0.7 },
  { left: 28, top: 34, size: 1.5, delay: 2.0 },
  { left: 34, top: 18, size: 2, delay: 1.5 },
  { left: 41, top: 9, size: 2.5, delay: 0.4 },
  { left: 48, top: 24, size: 1.5, delay: 2.4 },
  { left: 54, top: 13, size: 2, delay: 0.9 },
  { left: 61, top: 30, size: 1.5, delay: 1.8 },
  { left: 67, top: 16, size: 2.5, delay: 0.3 },
  { left: 73, top: 26, size: 1.5, delay: 2.7 },
  { left: 79, top: 11, size: 2, delay: 1.3 },
  { left: 86, top: 32, size: 2, delay: 0.6 },
  { left: 92, top: 18, size: 2.5, delay: 1.9 },
  { left: 11, top: 44, size: 1.5, delay: 2.2 },
  { left: 24, top: 48, size: 2, delay: 0.5 },
  { left: 38, top: 41, size: 1.5, delay: 1.4 },
  { left: 57, top: 43, size: 2, delay: 2.6 },
  { left: 70, top: 46, size: 1.5, delay: 0.8 },
  { left: 84, top: 44, size: 2, delay: 1.6 },
  { left: 18, top: 60, size: 1.5, delay: 2.9 },
  { left: 46, top: 55, size: 1.5, delay: 1.2 },
  { left: 64, top: 58, size: 2, delay: 0.1 },
  { left: 90, top: 56, size: 1.5, delay: 2.1 },
];

const LANTERN_PALETTES: Record<
  FloatingLantern['hue'],
  { top: string; mid: string; base: string; glow: string }
> = {
  gold: {
    top: '#f59e0b',
    mid: '#fcd34d',
    base: '#fffbeb',
    glow: 'rgba(255, 209, 102, 0.62)',
  },
  rose: {
    top: '#e8467c',
    mid: '#ff9ebb',
    base: '#fff4f7',
    glow: 'rgba(255, 138, 178, 0.58)',
  },
  peach: {
    top: '#ea580c',
    mid: '#fdba74',
    base: '#fff7ed',
    glow: 'rgba(251, 146, 60, 0.6)',
  },
};

const LANTERN_HUES: FloatingLantern['hue'][] = ['gold', 'rose', 'peach'];

const WishLanternsSection: React.FC<{ onCountChange?: (count: number) => void }> = ({
  onCountChange,
}) => {
  const [lanterns, setLanterns] = useState<FloatingLantern[]>([]);
  const [releasedCount, setReleasedCount] = useState(0);
  const [latestWish, setLatestWish] = useState(
    'Aasman pe kahin bhi click karo aur ek glowing wish lantern azaad karo.'
  );
  const nextIdRef = useRef(1);
  const lastWishIdxRef = useRef(-1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const pickWish = () => {
    let idx = Math.floor(Math.random() * LANTERN_WISHES.length);
    if (idx === lastWishIdxRef.current && LANTERN_WISHES.length > 1) {
      idx = (idx + 1) % LANTERN_WISHES.length;
    }
    lastWishIdxRef.current = idx;
    return LANTERN_WISHES[idx];
  };

  const spawnLantern = (xPct?: number, clientX?: number, clientY?: number) => {
    const id = nextIdRef.current++;
    const wish = pickWish();
    const durationSec = 9.5 + Math.random() * 3.5;
    const clampedX =
      xPct !== undefined ? Math.max(12, Math.min(88, xPct)) : 16 + Math.random() * 68;
    const hue = LANTERN_HUES[id % LANTERN_HUES.length];
    const scale = 0.92 + Math.random() * 0.2;

    const newLantern: FloatingLantern = {
      id,
      xPct: clampedX,
      wish,
      durationSec,
      hue,
      scale,
    };

    setLanterns((prev) => [...prev.slice(-14), newLantern]);
    const nextReleased = releasedCount + 1;
    setReleasedCount(nextReleased);
    onCountChange?.(nextReleased);
    setLatestWish(wish);
    setCatMood('sleepy', {
      line: 'Kitne pyare glowing lanterns... starry night mein neend aa rahi hai...',
      durationMs: 7500,
    });

    if (clientX !== undefined && clientY !== undefined) {
      triggerConfetti(clientX, clientY, 22);
    }

    const cleanup = window.setTimeout(() => {
      setLanterns((prev) => prev.filter((l) => l.id !== id));
    }, durationSec * 1000 + 250);
    timersRef.current.push(cleanup);
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    spawnLantern(xPct, e.clientX, e.clientY);
  };

  const handleReleaseTriple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const positions = [26, 50, 74];
    positions.forEach((pos, i) => {
      const t = window.setTimeout(() => {
        spawnLantern(
          pos + (Math.random() * 8 - 4),
          i === 1 ? rect.left + rect.width / 2 : undefined,
          i === 1 ? rect.top : undefined
        );
      }, i * 320);
      timersRef.current.push(t);
    });
  };

  return (
    <div
      id="wish-lanterns"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Night sky wishes
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Wish Lanterns
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Raat ke aasman pe tap karo ya button dabao — har glowing lantern Hani ke liye ek nayi
        birthday dua le kar upar udega.
      </p>

      <div className="photo-frame max-w-[760px] mx-auto mt-8 rounded-3xl p-3 sm:p-4">
        {/* Interactive Starry Night Sky Stage */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleSkyClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              spawnLantern();
            }
          }}
          aria-label="Click anywhere in the night sky to release a glowing wish lantern"
          className="relative h-[370px] sm:h-[420px] w-full rounded-2xl overflow-hidden cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          style={{
            background:
              'linear-gradient(180deg, #0b071e 0%, #19103b 48%, #34194f 82%, #53265b 100%)',
          }}
        >
          {/* Twinkling Starfield */}
          {NIGHT_STARS.map((star, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="animate-star-twinkle absolute rounded-full bg-amber-100 pointer-events-none"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size * 2}px`,
                height: `${star.size * 2}px`,
                animationDelay: `${star.delay}s`,
                boxShadow: '0 0 6px rgba(255, 241, 184, 0.85)',
              }}
            />
          ))}

          {/* Glowing Crescent Moon */}
          <div
            className="pointer-events-none absolute top-6 right-7 sm:top-8 sm:right-10"
            aria-hidden="true"
          >
            <div
              className="absolute -inset-4 rounded-full blur-xl opacity-45"
              style={{ background: 'rgba(255, 232, 163, 0.55)' }}
            />
            <svg viewBox="0 0 48 48" className="relative w-11 h-11 sm:w-12 sm:h-12">
              <path
                d="M28 6a18 18 0 1 0 15 27 14 14 0 1 1-15-27Z"
                fill="#fff2be"
              />
            </svg>
          </div>

          {/* Ambient Soft Horizon Glow */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                'radial-gradient(ellipse at 50% 100%, rgba(232, 70, 124, 0.28), transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Subtle Distant Silhouette Hills */}
          <svg
            viewBox="0 0 800 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-14 sm:h-16"
            aria-hidden="true"
          >
            <path
              d="M0 90 L0 56 Q140 22 290 52 T580 44 T800 54 L800 90 Z"
              fill="#120822"
              opacity="0.72"
            />
            <path
              d="M0 90 L0 70 Q200 44 410 66 T800 58 L800 90 Z"
              fill="#0b0516"
            />
          </svg>

          {/* Subtle Hint When Sky Has No Active Lanterns */}
          {lanterns.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span
                className="w-12 h-12 rounded-full grid place-items-center mb-3"
                style={{
                  background: 'rgba(255, 209, 102, 0.16)',
                  color: '#ffd166',
                  border: '1px solid rgba(255, 209, 102, 0.3)',
                }}
              >
                <Flame className="w-5 h-5" />
              </span>
              <p className="font-display italic text-lg sm:text-xl text-amber-100/90">
                Tap anywhere in the night sky to release a wish lantern
              </p>
              <p className="text-xs text-purple-200/65 mt-1">
                Each glowing lantern carries a special birthday wish for Hani
              </p>
            </div>
          )}

          {/* Active Rising Glowing Lanterns */}
          {lanterns.map((lantern) => {
            const palette = LANTERN_PALETTES[lantern.hue];
            return (
              <div
                key={lantern.id}
                className="animate-lantern-rise pointer-events-none absolute bottom-6 -translate-x-1/2 flex flex-col items-center"
                style={{
                  left: `${lantern.xPct}%`,
                  animationDuration: `${lantern.durationSec}s`,
                }}
              >
                <div
                  className="animate-lantern-sway flex flex-col items-center"
                  style={{
                    transform: `scale(${lantern.scale})`,
                    animationDelay: `${(lantern.id % 5) * 0.4}s`,
                  }}
                >
                  {/* Lantern SVG with Radiant Warm Halo */}
                  <div className="relative flex items-center justify-center">
                    <span
                      className="animate-lantern-glow absolute -inset-3 rounded-full blur-md"
                      style={{ background: palette.glow }}
                    />
                    <svg
                      viewBox="0 0 60 76"
                      className="relative w-11 h-14 sm:w-12 sm:h-15 drop-shadow-[0_0_12px_rgba(255,209,102,0.75)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient
                          id={`lanternGrad-${lantern.id}`}
                          cx="50%"
                          cy="76%"
                          r="68%"
                        >
                          <stop offset="0%" stopColor={palette.base} />
                          <stop offset="48%" stopColor={palette.mid} />
                          <stop offset="100%" stopColor={palette.top} />
                        </radialGradient>
                      </defs>
                      {/* Paper Lantern Dome */}
                      <path
                        d="M17 10 Q30 2 43 10 Q52 24 47 50 Q44 60 39 64 L21 64 Q16 60 13 50 Q8 24 17 10 Z"
                        fill={`url(#lanternGrad-${lantern.id})`}
                      />
                      {/* Delicate Paper Ribs */}
                      <path
                        d="M14 27 Q30 31 46 27"
                        fill="none"
                        stroke="rgba(120, 40, 15, 0.22)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M14 45 Q30 49 46 45"
                        fill="none"
                        stroke="rgba(120, 40, 15, 0.22)"
                        strokeWidth="1.2"
                      />
                      {/* Rim & Inner Warm Flame */}
                      <ellipse cx="30" cy="64" rx="9" ry="2.6" fill="#7c2d12" opacity="0.65" />
                      <ellipse cx="30" cy="62" rx="4.5" ry="5.5" fill="#fffbeb" />
                      <circle cx="30" cy="63" r="2.4" fill="#fbbf24" />
                    </svg>
                  </div>

                  {/* Floating Birthday Wish Label */}
                  <span
                    className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium whitespace-nowrap text-amber-50 shadow-sm"
                    style={{
                      background: 'rgba(15, 9, 34, 0.62)',
                      border: '1px solid rgba(255, 224, 150, 0.3)',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {lantern.wish}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Status Bar & Release Actions */}
        <div className="mt-4 px-1 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-left text-xs sm:text-sm min-w-0">
            <span className="font-display italic text-sm sm:text-base" style={{ color: 'var(--ink)' }}>
              &ldquo;{latestWish}&rdquo;
            </span>
            <span className="block text-[11px] mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
              {releasedCount} {releasedCount === 1 ? 'lantern' : 'lanterns'} released tonight
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => spawnLantern(undefined, e.clientX, e.clientY)}
              className="btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-4 h-4" />
              Release Lantern
            </button>
            <button
              type="button"
              onClick={handleReleaseTriple}
              className="btn-ghost rounded-full px-4 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Release 3
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   BIRTHDAY TRIVIA MINI-GAME & 'BEST FRIEND' BADGE
   ========================================================= */
const TRIVIA_BADGE_KEY = 'hani_best_friend_badge_v1';
const PASSING_SCORE = 3;

const BirthdayTriviaSection: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const [badgeUnlocked, setBadgeUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TRIVIA_BADGE_KEY) === 'unlocked';
    } catch {
      return false;
    }
  });
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = BIRTHDAY_TRIVIA_QUESTIONS.length;
  const currentQ = BIRTHDAY_TRIVIA_QUESTIONS[questionIdx];
  const answered = selectedOption !== null;
  const isCorrect = answered && selectedOption === currentQ.correctIndex;
  const progressPct = finished
    ? 100
    : Math.round(((questionIdx + (answered ? 1 : 0)) / total) * 100);

  const handleSelectOption = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (answered) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      triggerConfetti(e.clientX, e.clientY, 45);
      setCatMood('happy', {
        line: 'Purr-fect! Sahi jawab, Hani!',
        durationMs: 4200,
      });
    } else {
      setCatMood('surprised', {
        line: 'Meow?! Ohho, close tha!',
        durationMs: 4200,
      });
    }
  };

  const handleNext = () => {
    if (questionIdx + 1 < total) {
      setQuestionIdx((i) => i + 1);
      setSelectedOption(null);
      setCatMood('curious');
    } else {
      setFinished(true);
      onComplete?.();
      if (score >= PASSING_SCORE) {
        setBadgeUnlocked(true);
        setCatMood('happy', {
          line: 'Yay! Best Friend badge unlock ho gaya!',
          durationMs: 7000,
        });
        try {
          localStorage.setItem(TRIVIA_BADGE_KEY, 'unlocked');
        } catch {
          // ignore storage errors
        }
        triggerConfetti(window.innerWidth * 0.35, window.innerHeight * 0.4, 95);
        window.setTimeout(() => {
          triggerConfetti(window.innerWidth * 0.65, window.innerHeight * 0.38, 95);
        }, 280);
      } else {
        setCatMood('curious', {
          line: 'Bas thora sa aur! Dobara try karo!',
          durationMs: 5000,
        });
      }
    }
  };

  const handleRestart = () => {
    setQuestionIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      id="birthday-trivia"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Memory quiz
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Birthday Trivia
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Hamari yaadon ke 5 mazedaar sawaal — kam az kam {PASSING_SCORE} sahi jawab do aur apna{' '}
        <strong style={{ color: 'var(--rose)' }}>Best Friend</strong> badge unlock karo!
      </p>

      <div
        className="paper-card rounded-3xl max-w-[640px] mx-auto mt-8 p-6 sm:p-9 text-left"
        style={{ background: 'var(--card-strong)' }}
      >
        {/* Top Status & Progress Bar */}
        <div className="flex items-center justify-between text-xs font-medium mb-2.5 tabular-nums">
          <span style={{ color: 'var(--muted)' }}>
            {finished ? 'Quiz Complete' : `Question ${questionIdx + 1} of ${total}`}
          </span>
          <span className="inline-flex items-center gap-2">
            <span style={{ color: 'var(--rose)' }}>
              Score: {score} / {total}
            </span>
            {badgeUnlocked && (
              <span
                className="inline-flex items-center gap-1 font-semibold"
                style={{ color: 'var(--gold)' }}
              >
                · <Award className="w-3.5 h-3.5" /> Best Friend
              </span>
            )}
          </span>
        </div>

        <div
          className="h-2.5 rounded-full overflow-hidden mb-7"
          style={{ background: 'var(--surface)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--rose), var(--gold))',
            }}
          />
        </div>

        {!finished ? (
          <div key={currentQ.id} className="animate-pop-in">
            <h4 className="font-display text-xl sm:text-2xl font-semibold leading-snug mb-5">
              {currentQ.question}
            </h4>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQ.options.map((opt, idx) => {
                const isThisSelected = selectedOption === idx;
                const isThisCorrect = idx === currentQ.correctIndex;

                let borderColor = 'var(--line)';
                let bg = 'var(--surface)';
                let textColor = 'var(--ink)';

                if (answered) {
                  if (isThisCorrect) {
                    borderColor = '#29c7ac';
                    bg = 'rgba(41, 199, 172, 0.14)';
                  } else if (isThisSelected) {
                    borderColor = 'var(--rose)';
                    bg = 'rgba(232, 70, 124, 0.12)';
                  } else {
                    textColor = 'var(--muted)';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={(e) => handleSelectOption(idx, e)}
                    className={`w-full rounded-2xl px-4 py-3.5 text-left text-sm sm:text-[15px] font-medium flex items-center justify-between gap-3 transition-all ${
                      answered ? 'cursor-default' : 'cursor-pointer hover:-translate-y-0.5'
                    }`}
                    style={{
                      background: bg,
                      color: textColor,
                      border: `1.5px solid ${borderColor}`,
                    }}
                  >
                    <span>{opt}</span>
                    {answered && isThisCorrect && (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                    )}
                    {answered && isThisSelected && !isThisCorrect && (
                      <XCircle className="w-5 h-5 shrink-0" style={{ color: 'var(--rose)' }} />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                className="animate-pop-in mt-5 rounded-2xl px-4 py-3.5 text-sm leading-relaxed"
                style={{
                  background: isCorrect
                    ? 'rgba(41, 199, 172, 0.1)'
                    : 'rgba(232, 70, 124, 0.09)',
                  border: `1px solid ${isCorrect ? 'rgba(41, 199, 172, 0.35)' : 'var(--line)'}`,
                }}
              >
                <strong
                  className="block text-xs uppercase tracking-[0.16em] mb-1"
                  style={{ color: isCorrect ? '#16a085' : 'var(--rose)' }}
                >
                  {isCorrect ? 'Bilkul sahi jawab!' : 'Oops! Asal yaad ye thi:'}
                </strong>
                <span style={{ color: 'var(--ink)' }}>{currentQ.memoryNote}</span>
              </div>
            )}

            {answered && (
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {questionIdx + 1 < total ? 'Agla Sawaal' : 'Result Dekho'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-pop-in text-center py-2">
            {score >= PASSING_SCORE ? (
              <>
                {/* Unlocked Best Friend Medallion Badge */}
                <div className="relative w-32 h-32 mx-auto mb-5 flex items-center justify-center">
                  <div
                    className="absolute inset-0 rounded-full blur-xl opacity-45"
                    style={{ background: 'linear-gradient(135deg, var(--rose), var(--gold))' }}
                    aria-hidden="true"
                  />
                  <svg
                    viewBox="0 0 120 120"
                    className="relative w-28 h-28 drop-shadow-[0_12px_20px_rgba(232,70,124,0.3)]"
                    aria-label="Best Friend Golden Badge"
                  >
                    <defs>
                      <linearGradient id="bfBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff7aa8" />
                        <stop offset="50%" stopColor="#e8467c" />
                        <stop offset="100%" stopColor="#7b5cff" />
                      </linearGradient>
                      <linearGradient id="bfGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fff1b8" />
                        <stop offset="50%" stopColor="#ffd166" />
                        <stop offset="100%" stopColor="#c28828" />
                      </linearGradient>
                    </defs>
                    {/* Ribbon tails */}
                    <path d="M40 82 L30 114 L48 106 L56 114 L60 88 Z" fill="#e8467c" />
                    <path d="M80 82 L90 114 L72 106 L64 114 L60 88 Z" fill="#7b5cff" />
                    {/* Outer gold scalloped seal */}
                    <circle cx="60" cy="52" r="40" fill="url(#bfGoldGrad)" />
                    <circle cx="60" cy="52" r="34" fill="url(#bfBadgeGrad)" />
                    <circle
                      cx="60"
                      cy="52"
                      r="29"
                      fill="none"
                      stroke="#ffe599"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    {/* Heart & Star center */}
                    <path
                      d="M60 66 C60 66 43 55 43 45 C43 39 48 35 53.5 35 C56.8 35 59 36.8 60 39 C61 36.8 63.2 35 66.5 35 C72 35 77 39 77 45 C77 55 60 66 60 66 Z"
                      fill="#ffe599"
                    />
                  </svg>
                </div>

                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase"
                  style={{ color: 'var(--gold)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Badge Unlocked
                </div>

                <h4 className="font-display text-3xl sm:text-4xl font-semibold mt-1.5 hero-gradient-text">
                  Best Friend
                </h4>

                <p className="mt-2.5 text-sm sm:text-base max-w-md mx-auto leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Shabash Hani! Tumne <strong style={{ color: 'var(--ink)' }}>{score} / {total}</strong>{' '}
                  sahi jawab diye. Officially certified: meri choti behna aur meri sab se Best
                  Friend!
                </p>
              </>
            ) : (
              <>
                <div
                  className="w-20 h-20 mx-auto mb-4 rounded-full grid place-items-center"
                  style={{
                    background: 'rgba(232, 70, 124, 0.12)',
                    color: 'var(--rose)',
                  }}
                >
                  <Award className="w-9 h-9" />
                </div>
                <h4 className="font-display text-2xl sm:text-3xl font-semibold">
                  Bas Thora Sa Aur, Hani!
                </h4>
                <p className="mt-2.5 text-sm sm:text-base max-w-md mx-auto leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Tumhara score <strong style={{ color: 'var(--ink)' }}>{score} / {total}</strong>{' '}
                  raha. Kam az kam {PASSING_SCORE} sahi jawab do aur apna{' '}
                  <strong style={{ color: 'var(--rose)' }}>Best Friend</strong> badge unlock karo!
                </p>
              </>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className="btn-primary rounded-full px-8 py-3 text-sm font-medium mt-6 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Dobara Khelo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   CAT DRESS-UP
   ========================================================= */
const DRESS_UP_LOOKS: { id: CatAccessory; label: string; reaction: string }[] = [
  {
    id: 'hat',
    label: 'Tiny Birthday Hat',
    reaction: 'Party mode on! Cake kahan hai, Hani?',
  },
  {
    id: 'bowtie',
    label: 'Silk Bow Tie',
    reaction: 'Bilkul gentleman billi lag rahi hoon na?',
  },
  {
    id: 'sunglasses',
    label: 'Festive Sunglasses',
    reaction: 'Too cool for treats... acha theek hai, ek treat de do!',
  },
  {
    id: 'crown',
    label: 'Birthday Crown',
    reaction: 'Choti behna ki royal billi — meow!',
  },
  {
    id: 'none',
    label: 'Natural Look',
    reaction: 'Bina accessory ke bhi cute hoon, purr...',
  },
];

const CatDressUpSection: React.FC<{ onTryCountChange?: (count: number) => void }> = ({
  onTryCountChange,
}) => {
  const [lookIdx, setLookIdx] = useState(0);
  const [catIdx, setCatIdx] = useState(0);
  const [tryCount, setTryCount] = useState(0);

  const currentLook = DRESS_UP_LOOKS[lookIdx];
  const currentCat = CAT_FAMILY[catIdx];

  const handleToggleAccessory = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextIdx = (lookIdx + 1) % DRESS_UP_LOOKS.length;
    setLookIdx(nextIdx);
    const nextCount = tryCount + 1;
    setTryCount(nextCount);
    onTryCountChange?.(nextCount);
    triggerConfetti(e.clientX, e.clientY, 45);
    const nextLook = DRESS_UP_LOOKS[nextIdx];
    setCatMood(nextLook.id === 'none' ? 'sleepy' : 'happy', {
      line: nextLook.reaction,
      durationMs: 5000,
    });
  };

  return (
    <div
      id="cat-dress-up"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Style the birthday cat
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Cat Dress-Up
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Button dabao aur billi ka birthday look badlo — tiny hat, bow tie, ya festive sunglasses!
      </p>

      <div
        className="paper-card rounded-2xl max-w-[600px] mx-auto mt-8 px-6 py-9 sm:px-9"
        style={{ background: 'var(--card-strong)' }}
      >
        {/* Select which family cat to dress up */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-full mb-6"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
        >
          {CAT_FAMILY.map((cat, idx) => {
            const selected = idx === catIdx;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCatIdx(idx)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  selected ? 'text-white shadow-[0_6px_14px_rgba(232,70,124,0.25)]' : 'opacity-75 hover:opacity-100'
                }`}
                style={
                  selected
                    ? { background: 'linear-gradient(100deg, var(--rose), var(--vio))' }
                    : { background: 'transparent', color: 'var(--ink)' }
                }
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Live Animated Cat Stage */}
        <div className="h-[184px] flex items-center justify-center">
          <div className="animate-cat-bob w-36 sm:w-40 drop-shadow-[0_14px_20px_rgba(232,70,124,0.2)]">
            <CatIllustration
              color={currentCat.color}
              accessory={currentLook.id}
              mood={currentLook.id === 'none' ? 'sleepy' : 'happy'}
              className="w-full"
            />
          </div>
        </div>

        {/* Clean Unboxed Look Metadata */}
        <div className="mt-4 text-xs tracking-wide tabular-nums" style={{ color: 'var(--muted)' }}>
          {currentCat.name} · {currentLook.label} ({lookIdx + 1} / {DRESS_UP_LOOKS.length})
        </div>

        <p
          key={`${catIdx}-${lookIdx}`}
          className="animate-pop-in font-display italic text-lg sm:text-xl mt-2 mb-6 min-h-[32px]"
        >
          &ldquo;{currentLook.reaction}&rdquo;
        </p>

        <button
          type="button"
          onClick={handleToggleAccessory}
          className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          Cat Dress-Up
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   DAILY AFFIRMATIONS
   ========================================================= */
const DailyAffirmationsSection: React.FC<{ onReadCountChange?: (count: number) => void }> = ({
  onReadCountChange,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [clickCount, setClickCount] = useState(0);

  const handleNextAffirmation = (e: React.MouseEvent<HTMLButtonElement>) => {
    setQuoteIdx((prev) => (prev + 1) % DAILY_AFFIRMATIONS.length);
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    onReadCountChange?.(nextCount);
    triggerConfetti(e.clientX, e.clientY, 45);
    setCatMood('sleepy', {
      line: 'Itni pyaari baat... dil ko sukoon mil gaya, purr...',
      durationMs: 6500,
    });
  };

  return (
    <div
      id="affirmations"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Daily reminder
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
        Daily Affirmations
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Jab bhi thora pyaar aur hosla chahiye ho, button dabao aur apna daily reminder parho.
      </p>

      <div
        className="paper-card rounded-2xl max-w-[620px] mx-auto mt-8 px-6 py-9 sm:px-10"
        style={{ background: 'var(--card-strong)' }}
      >
        <p
          key={clickCount}
          className="animate-pop-in font-display italic font-normal text-lg sm:text-[22px] leading-relaxed min-h-[104px] flex items-center justify-center mb-4"
        >
          &ldquo;{DAILY_AFFIRMATIONS[quoteIdx]}&rdquo;
        </p>

        <div className="text-xs mb-6 tabular-nums" style={{ color: 'var(--muted)' }}>
          Affirmation {quoteIdx + 1} of {DAILY_AFFIRMATIONS.length} · For Hani
        </div>

        <button
          type="button"
          onClick={handleNextAffirmation}
          className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          Get a Daily Dose of Love
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   TAB 1: TANG KARAI
   ========================================================= */
const TangKaraiPane: React.FC<{
  onRoastDone?: () => void;
  onBestBhaiDone?: () => void;
  onLieDetectorDone?: () => void;
}> = ({ onRoastDone, onBestBhaiDone, onLieDetectorDone }) => {
  const [roastIdx, setRoastIdx] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);

  const handleRoast = () => {
    let next = Math.floor(Math.random() * ROASTS.length);
    if (next === roastIdx) next = (next + 1) % ROASTS.length;
    setRoastIdx(next);
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    window.setTimeout(() => setShaking(false), 440);
    triggerConfetti(undefined, undefined, 40);
    onRoastDone?.();
    setCatMood('surprised', {
      line: 'Oof! Bhai ne phir tang kiya!',
      durationMs: 4500,
    });
  };

  const rowRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const [noPos, setNoPos] = useState<{ left: string; top: string }>({
    left: 'calc(50% + 12px)',
    top: '0px',
  });
  const [qaReply, setQaReply] = useState('');

  const dodgeNo = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const row = rowRef.current;
    const btn = noBtnRef.current;
    if (!row || !btn) return;
    const maxW = Math.max(0, row.clientWidth - btn.offsetWidth);
    const left = Math.random() * maxW;
    const top = Math.random() * 58;
    setNoPos({ left: `${left}px`, top: `${top}px` });
    setQaReply(DODGE_TAUNTS[Math.floor(Math.random() * DODGE_TAUNTS.length)]);
    setCatMood('surprised', {
      line: 'Haha! "No" button bhag gaya!',
      durationMs: 3600,
    });
  };

  const [giftPct, setGiftPct] = useState(0);
  const [giftMsg, setGiftMsg] = useState('Gift abhi load nahi hua.');
  const giftTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (giftTimerRef.current) window.clearInterval(giftTimerRef.current);
    };
  }, []);

  const loadGift = () => {
    if (giftTimerRef.current) window.clearInterval(giftTimerRef.current);
    let p = 0;
    setGiftPct(0);
    setGiftMsg('Loading...');
    setCatMood('curious', { line: 'Ooh, gift load ho raha hai!', durationMs: 6000 });
    giftTimerRef.current = window.setInterval(() => {
      p += 1;
      setGiftPct(p);
      if (p === 30) setGiftMsg('Gift dhoondh raha hoon...');
      if (p === 60) setGiftMsg('Gift wrap ho raha hai...');
      if (p === 90) setGiftMsg('Bas aakhri step...');
      if (p === 99) {
        setGiftMsg('99%... network issue aa gaya.');
        if (giftTimerRef.current) window.clearInterval(giftTimerRef.current);
        window.setTimeout(() => {
          setGiftMsg(
            'Error: bhai ka wallet khali hai. Gift ki jagah dher saari duayein aur ek chocolate udhaar.'
          );
          triggerConfetti(undefined, undefined, 90);
          setCatMood('surprised', {
            line: 'Meow?! 99% pe wallet khali?!',
            durationMs: 5500,
          });
        }, 850);
      }
    }, 55);
  };

  const [liePct, setLiePct] = useState(0);
  const [lieBusy, setLieBusy] = useState(false);
  const [lieResult, setLieResult] = useState('Scan ke liye button dabao.');
  const lieTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (lieTimerRef.current) window.clearInterval(lieTimerRef.current);
    };
  }, []);

  const scanLie = () => {
    if (lieBusy) return;
    setLieBusy(true);
    setLiePct(0);
    setLieResult('Scanning...');
    setCatMood('curious', { line: 'Shhh... sach ya jhoot scan ho raha hai!', durationMs: 4000 });
    let p = 0;
    lieTimerRef.current = window.setInterval(() => {
      p += 2;
      setLiePct(p);
      if (p >= 100) {
        if (lieTimerRef.current) window.clearInterval(lieTimerRef.current);
        setLieBusy(false);
        setLieResult(
          LIE_DETECTOR_RESULTS[Math.floor(Math.random() * LIE_DETECTOR_RESULTS.length)]
        );
        triggerConfetti(undefined, undefined, 60);
        onLieDetectorDone?.();
        setCatMood('surprised', {
          line: 'Busted! Lie detector ne sach nikal liya!',
          durationMs: 4800,
        });
      }
    }, 45);
  };

  return (
    <div className="space-y-14">
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Bhai ka special
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Thori Si Tang Karai
        </h3>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          Birthday hai to thori si tang karna to banta hai. Sirf pyaar se, Hani!
        </p>

        {/* Roast Box */}
        <div
          className={`paper-card rounded-2xl max-w-[600px] mx-auto mt-7 px-6 py-8 ${
            shaking ? 'animate-shake' : ''
          }`}
        >
          <div className="font-display italic text-lg sm:text-[21px] leading-relaxed min-h-[92px] flex items-center justify-center mb-5">
            {roastIdx === null ? 'Roast button dabao, agar himmat hai.' : ROASTS[roastIdx]}
          </div>
          <button
            type="button"
            onClick={handleRoast}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            Roast Hani
          </button>
        </div>

        {/* Best Bhai Quiz */}
        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-5 py-8">
          <h4 className="font-display text-xl sm:text-2xl font-semibold leading-snug mb-6">
            Kya tumhara bhai duniya ka sab se best bhai hai?
          </h4>
          <div ref={rowRef} className="relative h-[108px]">
            <button
              type="button"
              onClick={() => {
                setQaReply('Pata tha! Ab treat pakki, bhai ko pizza chahiye.');
                triggerConfetti(undefined, undefined, 100);
                onBestBhaiDone?.();
                setCatMood('happy', {
                  line: 'Yay! Best bhai confirm ho gaya! Pizza party!',
                  durationMs: 5000,
                });
              }}
              className="btn-primary absolute top-0 left-[calc(50%-98px)] rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              Yes
            </button>
            <button
              ref={noBtnRef}
              type="button"
              onMouseEnter={dodgeNo}
              onTouchStart={dodgeNo}
              onClick={dodgeNo}
              style={{ left: noPos.left, top: noPos.top }}
              className="btn-ghost absolute rounded-full px-8 py-3 text-sm font-medium cursor-pointer transition-[left,top] duration-200 whitespace-nowrap"
            >
              No
            </button>
          </div>
          <p className="mt-3 min-h-[26px] text-sm sm:text-base font-medium" style={{ color: 'var(--gold)' }}>
            {qaReply}
          </p>
        </div>

        {/* 99% Birthday Gift */}
        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-6 py-8">
          <h4 className="font-display text-xl sm:text-2xl font-semibold mb-2">Birthday Gift</h4>
          <div className="h-3 rounded-full overflow-hidden my-4" style={{ background: 'var(--surface)' }}>
            <div
              className="h-full transition-[width] duration-100 rounded-full"
              style={{ width: `${giftPct}%`, background: 'linear-gradient(90deg, var(--rose), var(--gold))' }}
            />
          </div>
          <p className="min-h-[50px] text-sm sm:text-base leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>
            {giftMsg}
          </p>
          <button
            type="button"
            onClick={loadGift}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            Gift load karo
          </button>
        </div>
      </div>

      {/* Report Card */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Official document
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Hani ki Report Card
        </h3>

        <div
          className="paper-card rounded-2xl max-w-[560px] mx-auto mt-7 p-4 sm:p-5 text-left"
          style={{ background: 'var(--card-strong)' }}
        >
          <div className="rounded-xl px-5 py-3" style={{ border: '1px solid var(--line)' }}>
            {REPORT_CARD.map((row) => (
              <div
                key={row.subject}
                className="flex items-center justify-between py-3.5 text-sm sm:text-base"
                style={{ borderBottom: '1px solid var(--line)' }}
              >
                <span>{row.subject}</span>
                <strong
                  className="font-display text-xl sm:text-2xl font-semibold tabular-nums"
                  style={{ color: row.isBad ? 'var(--rose)' : 'var(--gold)' }}
                >
                  {row.grade}
                </strong>
              </div>
            ))}
            <p
              className="font-display italic text-base leading-relaxed py-4"
              style={{ color: 'var(--muted)' }}
            >
              Remarks: Hani bohot achhi behna hai, bas bhai ko thora zyada yaad kiya kare.
            </p>
          </div>
        </div>
      </div>

      {/* Lie Detector */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Sach ya jhoot
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Lie Detector
        </h3>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          Sawaal: &ldquo;Hani, kya tumne aaj bhai ko miss kiya?&rdquo;
        </p>

        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-6 py-8">
          <div className="h-3 rounded-full overflow-hidden mb-5" style={{ background: 'var(--surface)' }}>
            <div
              className="h-full transition-[width] duration-75 rounded-full"
              style={{ width: `${liePct}%`, background: 'linear-gradient(90deg, var(--rose), var(--gold))' }}
            />
          </div>
          <p className="min-h-[52px] text-sm sm:text-base leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>
            {lieResult}
          </p>
          <button
            type="button"
            onClick={scanLie}
            disabled={lieBusy}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {lieBusy ? 'Scanning...' : 'Scan shuru'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   TAB 2: GAMES
   ========================================================= */
interface SpawnedCat {
  id: number;
  xPct: number;
  yPct: number;
  color: string;
}

const CAT_GAME_COLORS = ['#f4a259', '#b892ff', '#ff82ab', '#52c6c2'];

const GamesPane: React.FC<{
  onBalloonDone?: () => void;
  onDareDone?: () => void;
}> = ({ onBalloonDone, onDareDone }) => {
  const [popped, setPopped] = useState<boolean[]>(() => BALLOON_WISHES.map(() => false));
  const [balloonWish, setBalloonWish] = useState('Koi balloon phodo');

  const popBalloon = (idx: number, e: React.MouseEvent) => {
    if (popped[idx]) return;
    playPopSound();
    setPopped((prev) => prev.map((v, i) => (i === idx ? true : v)));
    setBalloonWish(BALLOON_WISHES[idx].wish);
    triggerConfetti(e.clientX, e.clientY, 55);
    onBalloonDone?.();
    setCatMood('surprised', {
      line: 'POP! Ek aur pyari wish nikli!',
      durationMs: 3800,
    });
  };

  const allBalloonsPopped = popped.every(Boolean);

  const [playing, setPlaying] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [spawnedCats, setSpawnedCats] = useState<SpawnedCat[]>([]);
  const spawnIdRef = useRef(1);
  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (!playing) return;

    const spawnIv = window.setInterval(() => {
      const id = spawnIdRef.current++;
      const cat: SpawnedCat = {
        id,
        xPct: 8 + Math.random() * 76,
        yPct: 8 + Math.random() * 70,
        color: CAT_GAME_COLORS[Math.floor(Math.random() * CAT_GAME_COLORS.length)],
      };
      setSpawnedCats((prev) => [...prev, cat]);
      window.setTimeout(() => {
        setSpawnedCats((prev) => prev.filter((c) => c.id !== id));
      }, 1150);
    }, 540);

    const timerIv = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(spawnIv);
          window.clearInterval(timerIv);
          setPlaying(false);
          setGameEnded(true);
          setSpawnedCats([]);
          setBestScore((b) => Math.max(b, scoreRef.current));
          triggerConfetti(undefined, undefined, 110);
          setCatMood('happy', {
            line: `Shabash! Tumne ${scoreRef.current} billiyan pakad li!`,
            durationMs: 5500,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(spawnIv);
      window.clearInterval(timerIv);
    };
  }, [playing]);

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(20);
    setGameEnded(false);
    setSpawnedCats([]);
    setPlaying(true);
    setCatMood('curious', {
      line: 'Ready? Jaldi jaldi billiyon ko pakdo!',
      durationMs: 5000,
    });
  };

  const catchCat = (catId: number, e: React.PointerEvent) => {
    e.stopPropagation();
    setSpawnedCats((prev) => prev.filter((c) => c.id !== catId));
    setScore((s) => s + 1);
    triggerConfetti(e.clientX, e.clientY, 20);
    setCatMood('happy', { durationMs: 2200 });
  };

  const [dare, setDare] = useState('Dare button dabao, agar himmat hai.');
  const [dareBusy, setDareBusy] = useState(false);

  const spinDare = () => {
    if (dareBusy) return;
    setDareBusy(true);
    setCatMood('curious', { line: 'Dekhte hain kya dare aata hai...', durationMs: 3000 });
    let count = 0;
    const iv = window.setInterval(() => {
      setDare(DARES[Math.floor(Math.random() * DARES.length)]);
      count += 1;
      if (count > 14) {
        window.clearInterval(iv);
        setDareBusy(false);
        triggerConfetti(undefined, undefined, 55);
        onDareDone?.();
        setCatMood('surprised', {
          line: 'Ooh! Himmat hai to ye dare poora karo!',
          durationMs: 5000,
        });
      }
    }, 85);
  };

  return (
    <div className="space-y-14">
      {/* Balloons */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Pop the balloons
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Wishes Wali Balloons
        </h3>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          Har balloon ke andar ek wish chhupi hai. Phodo aur dekho!
        </p>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-5 mt-8 mb-6 min-h-[110px]">
          {BALLOON_WISHES.map((b, i) => (
            <button
              key={b.wish}
              type="button"
              onClick={(e) => popBalloon(i, e)}
              aria-label={`Pop balloon ${i + 1}`}
              disabled={popped[i]}
              className={`relative w-15 h-19 rounded-[50%_50%_48%_48%] border-0 cursor-pointer transition-all duration-300 shadow-[inset_-6px_-8px_12px_rgba(0,0,0,0.16),0_10px_20px_rgba(59,31,63,0.14)] ${
                popped[i] ? 'scale-0 opacity-0 pointer-events-none' : 'animate-balloon hover:scale-105'
              }`}
              style={{
                background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.65), transparent 42%), ${b.color}`,
                animationDelay: `${i * 0.28}s`,
              }}
            >
              <span
                className="absolute left-1/2 top-full w-[1.5px] h-8 opacity-45"
                style={{ background: 'var(--muted)' }}
              />
            </button>
          ))}
        </div>

        <div className="paper-card rounded-2xl max-w-[520px] mx-auto px-6 py-5 font-display italic text-lg sm:text-xl min-h-[80px] flex items-center justify-center">
          {balloonWish}
        </div>

        {allBalloonsPopped && (
          <button
            type="button"
            onClick={() => {
              setPopped(BALLOON_WISHES.map(() => false));
              setBalloonWish('Balloons wapas aa gaye! Phir se phodo.');
            }}
            className="btn-ghost rounded-full px-6 py-2.5 text-xs font-medium mt-4 cursor-pointer"
          >
            Balloons dobara lao
          </button>
        )}
      </div>

      {/* Billi Pakdo Game */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Game time
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Billi Pakdo
        </h3>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          20 seconds mein jitni billiyan pakad sako, pakdo!
        </p>

        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-5 py-7">
          <div className="flex items-center justify-center gap-5 text-sm sm:text-base tabular-nums">
            <span>
              Score: <strong style={{ color: 'var(--rose)' }}>{score}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Time: <strong style={{ color: 'var(--gold)' }}>{timeLeft}s</strong>
            </span>
            {bestScore > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Best: <strong>{bestScore}</strong>
                </span>
              </>
            )}
          </div>

          <div
            className="relative h-[280px] overflow-hidden mt-4 rounded-xl touch-manipulation select-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
          >
            {!playing && !gameEnded && (
              <div className="h-full grid place-items-center px-4 text-sm" style={{ color: 'var(--muted)' }}>
                Start button dabao aur billiyon pe tap karo!
              </div>
            )}

            {gameEnded && (
              <div className="h-full grid place-items-center px-4">
                <p className="font-display text-xl sm:text-2xl font-semibold">
                  Game over! Tumne {score} billiyan pakdi.
                </p>
              </div>
            )}

            {spawnedCats.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onPointerDown={(e) => catchCat(cat.id, e)}
                aria-label="Catch cat"
                style={{ left: `${cat.xPct}%`, top: `${cat.yPct}%` }}
                className="animate-pop-in absolute w-14 h-14 p-1 bg-transparent border-0 cursor-pointer"
              >
                <CatIllustration color={cat.color} className="w-full h-full" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium mt-5 cursor-pointer whitespace-nowrap"
          >
            {playing ? 'Restart' : 'Start'}
          </button>
        </div>
      </div>

      {/* Birthday Dare */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Himmat hai?
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Birthday Dare
        </h3>

        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-6 py-8">
          <div className="font-display italic text-lg sm:text-[21px] leading-relaxed min-h-[92px] flex items-center justify-center mb-5">
            {dare}
          </div>
          <button
            type="button"
            onClick={spinDare}
            disabled={dareBusy}
            className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            Dare do mujhe
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   TAB 3: EXTRAS
   ========================================================= */
const ExtrasPane: React.FC<{
  onCouponDone?: () => void;
  onLoveMeterDone?: () => void;
}> = ({ onCouponDone, onLoveMeterDone }) => {
  const [redeemed, setRedeemed] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const onCouponDoneRef = useRef(onCouponDone);
  onCouponDoneRef.current = onCouponDone;

  useEffect(() => {
    if (Object.values(redeemed).some(Boolean)) {
      onCouponDoneRef.current?.();
    }
  }, [redeemed]);

  const toggleCoupon = (id: string, e: React.MouseEvent) => {
    const next = { ...redeemed, [id]: !redeemed[id] };
    setRedeemed(next);
    if (next[id]) {
      triggerConfetti(e.clientX, e.clientY, 50);
      onCouponDone?.();
      setCatMood('happy', {
        line: 'Yay! Birthday coupon redeem ho gaya!',
        durationMs: 4500,
      });
    }
    try {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const [loveVal, setLoveVal] = useState(0);
  const broken = loveVal >= 100;

  const handleLoveChange = (val: number) => {
    setLoveVal(val);
    if (val >= 100) {
      triggerConfetti(undefined, undefined, 90);
      onLoveMeterDone?.();
      setCatMood('happy', {
        line: 'Meter toot gaya! Itna pyaar!',
        durationMs: 5500,
      });
    }
  };

  const loveMessage = broken
    ? 'Meter toot gaya! Itna pyaar machine sambhal nahi payi.'
    : loveVal === 0
      ? 'Slider kheench kar dekho: bhai se kitna pyaar hai?'
      : loveVal < 30
        ? 'Bas itna? Aur kheencho!'
        : loveVal < 70
          ? 'Theek hai, lekin aur zyada hona chahiye...'
          : 'Almost there, bas thora aur!';

  return (
    <div className="space-y-14">
      {/* Printed Paper Coupons */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Bhai ki taraf se
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Special Coupons
        </h3>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          Birthday gift ki jagah ye coupons. Tap karo aur redeem karo!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[680px] mx-auto mt-7">
          {COUPONS.map((cp) => {
            const isUsed = Boolean(redeemed[cp.id]);
            return (
              <button
                key={cp.id}
                type="button"
                onClick={(e) => toggleCoupon(cp.id, e)}
                className={`paper-card relative rounded-xl p-5 text-center cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                  isUsed ? 'opacity-65' : 'hover:-translate-y-0.5'
                }`}
                style={{
                  background: 'var(--card-strong)',
                  border: '1.5px dashed var(--gold)',
                }}
              >
                <strong className="block font-display text-lg font-semibold mb-1.5">{cp.title}</strong>
                <small className="block text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {cp.desc}
                </small>
                {isUsed && (
                  <span
                    className="absolute inset-0 grid place-items-center text-lg font-bold tracking-[0.2em] -rotate-12 pointer-events-none"
                    style={{ color: 'var(--rose)' }}
                  >
                    REDEEMED
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="paper-card rounded-2xl max-w-[580px] mx-auto px-6 py-7 text-left">
        <h3 className="font-display text-2xl font-semibold mb-3">Birthday Terms &amp; Conditions</h3>
        <ol
          className="list-decimal pl-5 space-y-2 text-sm sm:text-[15px] leading-relaxed"
          style={{ color: 'var(--muted)' }}
        >
          {BIRTHDAY_TERMS.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ol>
      </div>

      {/* Love Meter */}
      <div>
        <p className="text-xs font-medium tracking-[0.22em] uppercase" style={{ color: 'var(--gold)' }}>
          Pyaar ki pemaish
        </p>
        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center">
          Love Meter
        </h3>

        <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-6 px-6 py-8">
          <div
            className="font-display text-5xl sm:text-6xl font-semibold tabular-nums"
            style={{ color: 'var(--rose)' }}
          >
            {broken ? '1000%' : `${loveVal}%`}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={loveVal}
            aria-label="Love meter slider"
            onChange={(e) => handleLoveChange(Number(e.target.value))}
            className="w-full my-5 cursor-pointer"
            style={{ accentColor: 'var(--rose)' }}
          />
          <p className="min-h-[48px] text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
            {loveMessage}
          </p>
        </div>
      </div>
    </div>
  );
};
