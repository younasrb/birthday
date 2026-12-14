import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Heart,
  MailOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  CAT_FAMILY,
  CHAT_MESSAGES,
  GALLERY_SLOTS,
  JAR_WISHES,
  LETTER_TEXT,
  MEMORIES,
  MEMORY_LANE_SLIDES,
  WHY_SPECIAL,
  type ChatLine,
  type MemoryLaneSlide,
} from '../data/birthdayData';
import { setCatMood } from '../utils/catMood';
import { playMeowSound, playPopSound, triggerConfetti } from '../utils/confetti';
import { CatIllustration } from './CatSvg';
import { CuteRibbonBow, CuteWashiTape } from './CuteDecor';

const DEFAULT_POLAROID_PHOTOS: Record<number, { url: string; caption: string }> = {
  1: {
    url: '/src/assets/images/memory_lane_cake_1795181209951.jpg',
    caption: 'Candlelight & Cake',
  },
  2: {
    url: '/src/assets/images/memory_lane_chai_1795181210436.jpg',
    caption: 'Rainy Evening Chai',
  },
  3: {
    url: '/src/assets/images/memory_lane_cat_1795181209352.jpg',
    caption: 'Morning Sun & Gifts',
  },
  4: {
    url: '/src/assets/images/memory_lane_sunset_1795181207496.jpg',
    caption: 'Twilight Terrace',
  },
};

const POLAROID_TILTS = ['-rotate-1', 'rotate-1', '-rotate-[0.6deg]', 'rotate-[0.8deg]', '-rotate-1', 'rotate-[0.7deg]'];

const CHAT_TIMESTAMPS = [
  '12:00 AM',
  '12:00 AM',
  '12:01 AM',
  '12:01 AM',
  '12:01 AM',
  '12:02 AM',
  '12:02 AM',
  '12:02 AM',
  '12:03 AM',
  '12:03 AM',
];

interface LetterAndMemoriesProps {
  onWishJarComplete?: () => void;
  isFunZoneUnlocked?: boolean;
  showLetter?: boolean;
  showMemories?: boolean;
}

export const LetterAndMemories: React.FC<LetterAndMemoriesProps> = ({
  onWishJarComplete,
  isFunZoneUnlocked = true,
  showLetter = true,
  showMemories = true,
}) => {
  useEffect(() => {
    // If Admin hid Memories & Chats while keeping Letter visible, unlock next step cleanly
    if (showLetter && !showMemories && !isFunZoneUnlocked) {
      onWishJarComplete?.();
    }
  }, [showLetter, showMemories, isFunZoneUnlocked, onWishJarComplete]);

  return (
    <>
      {showLetter && <LetterSection />}
      {showMemories && (
        <>
          <MemoriesSection />
          <MemoryLaneSection />
          <ChatsSection />
          <GallerySection />
          <CatCornerSection />
          <WhySpecialSection />
          <WishJarSection
            onWishOpened={onWishJarComplete}
            isNextUnlocked={isFunZoneUnlocked}
          />
        </>
      )}
    </>
  );
};

/* ---------- Standalone Multi-Page Exports ---------- */
export const LetterPage: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => (
  <LetterSection onLetterComplete={onComplete} />
);

export const MemoriesAndGalleryPage: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const completedRef = useRef(false);
  const triggerOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  };

  return (
    <>
      <MemoriesSection />
      <MemoryLaneSection
        onViewedCountChange={(count) => {
          if (count >= 2) triggerOnce();
        }}
      />
      <GallerySection onPhotoInteracted={triggerOnce} />
      <WhySpecialSection />
    </>
  );
};

export const ChatsPage: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => (
  <ChatsSection onChatsComplete={onComplete} />
);

export const CatsAndWishJarPage: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => (
  <>
    <CatCornerSection />
    <WishJarSection onWishOpened={onComplete} />
  </>
);

/* ---------- 1. Dil Se Wax-Seal Envelope & Cotton Stationery Letter ---------- */
const LetterSection: React.FC<{ onLetterComplete?: () => void }> = ({ onLetterComplete }) => {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [displayed, setDisplayed] = useState('');
  const [finished, setFinished] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [hugNote, setHugNote] = useState(false);
  const timerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onLetterComplete);
  onCompleteRef.current = onLetterComplete;
  const completedOnceRef = useRef(false);

  const notifyComplete = () => {
    if (completedOnceRef.current) return;
    completedOnceRef.current = true;
    onCompleteRef.current?.();
  };

  useEffect(() => {
    if (!envelopeOpen) return;
    let i = 0;
    setDisplayed('');
    setFinished(false);
    timerRef.current = window.setInterval(() => {
      i += 2;
      setDisplayed(LETTER_TEXT.slice(0, i));
      if (i >= LETTER_TEXT.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDisplayed(LETTER_TEXT);
        setFinished(true);
        notifyComplete();
      }
    }, 16);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [envelopeOpen]);

  const openEnvelope = (e: React.MouseEvent<HTMLButtonElement>) => {
    playPopSound();
    triggerConfetti(e.clientX, e.clientY, 75);
    setEnvelopeOpen(true);
    setCatMood('happy', {
      line: 'Aaram se parhna Hani — bhai ne dil se likha hai!',
      durationMs: 4200,
    });
  };

  const showFullLetter = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setDisplayed(LETTER_TEXT);
    setFinished(true);
    notifyComplete();
  };

  const replayLetter = () => {
    setEnvelopeOpen(false);
    window.setTimeout(() => setEnvelopeOpen(true), 25);
  };

  const sendHug = (e: React.MouseEvent<HTMLButtonElement>) => {
    playPopSound();
    triggerConfetti(e.clientX, e.clientY, 65);
    setHugCount((c) => c + 1);
    setHugNote(true);
    setCatMood('happy', {
      line: 'Aww!! Bhai ko Hani ka pyaara sa hug mil gaya!',
      durationMs: 3800,
    });
    window.setTimeout(() => setHugNote(false), 3000);
  };

  return (
    <section
      id="letter"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        A note for you
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Dil Se
      </h2>

      {!envelopeOpen ? (
        /* Tactile Sealed Birthday Envelope */
        <div className="editorial-stationery max-w-[660px] mx-auto mt-10 rounded-[30px] px-6 py-12 sm:px-12 sm:py-16 text-center">
          <div className="flex justify-center mb-3">
            <CuteRibbonBow size="md" />
          </div>
          <p
            className="text-[11px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: 'var(--muted)' }}
          >
            Sealed With Love · 15 December
          </p>

          <h3 className="font-display italic text-2xl sm:text-3xl font-semibold mt-3">
            Dear Hani,
          </h3>
          <p
            className="mt-2.5 text-sm sm:text-base max-w-md mx-auto leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            Bhai ne tumhare birthday par dil ki kuch khaas baatein likhi hain. Wax seal pe tap
            karke envelope kholo.
          </p>

          <div className="my-8 flex justify-center">
            <button
              type="button"
              onClick={openEnvelope}
              aria-label="Break wax seal and open bhai's letter"
              className="wax-seal-btn w-24 h-24 rounded-full border-0 cursor-pointer flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <span className="font-display italic text-3xl font-bold leading-none">H</span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] mt-1 opacity-90">
                Open
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={openEnvelope}
            className="btn-ghost rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <MailOpen className="w-4 h-4" style={{ color: 'var(--rose)' }} />
            Letter Kholo
          </button>
        </div>
      ) : (
        /* Single-Surface Tactile Cotton Stationery Sheet (zero double-nested boxes) */
        <div className="animate-card-reveal editorial-stationery relative max-w-[700px] mx-auto mt-10 rounded-3xl px-6 py-9 sm:px-12 sm:py-12 text-left">
          <div
            className="flex items-center justify-between pb-5 mb-7 text-xs tracking-[0.18em] uppercase font-medium"
            style={{ color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}
          >
            <span>Dear Hani</span>
            <span>15 December</span>
          </div>

          <p className="font-display italic font-normal text-lg sm:text-[22px] leading-[1.88] min-h-[180px]">
            {displayed}
            {!finished && (
              <span
                className="inline-block w-[1.5px] h-[1.05em] ml-1 align-middle animate-pulse"
                style={{ background: 'var(--rose)' }}
              />
            )}
          </p>

          <div
            className="mt-9 pt-6 flex flex-wrap items-center justify-between gap-4"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            <div className="flex items-center gap-3.5">
              {/* Embossed Gradient Seal Monogram */}
              <div
                className="w-10 h-10 rounded-full grid place-items-center font-display italic text-base font-semibold text-white shrink-0 shadow-[0_6px_16px_rgba(232,70,124,0.32)]"
                style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
                aria-hidden="true"
              >
                H
              </div>
              <div>
                <div className="font-display italic text-base font-medium">
                  Tumhara bhai, hamesha
                </div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>
                  Written with love
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={sendHug}
                className="btn-ghost rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--rose)' }}
              >
                <Heart className={`w-3.5 h-3.5 ${hugCount > 0 ? 'fill-current' : ''}`} />
                {hugCount > 0 ? `Hug Sent (${hugCount})` : 'Dil Se Hug Bhejo'}
              </button>

              {finished ? (
                <button
                  type="button"
                  onClick={replayLetter}
                  className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer bg-transparent border-0 opacity-75 hover:opacity-100 transition-opacity px-2 py-1"
                  style={{ color: 'var(--muted)' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Dobara parho
                </button>
              ) : (
                <button
                  type="button"
                  onClick={showFullLetter}
                  className="btn-ghost rounded-full px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Poora Letter Dikhao
                </button>
              )}
            </div>
          </div>

          {hugNote && (
            <p
              className="animate-pop-in mt-4 text-xs font-semibold text-right"
              style={{ color: 'var(--gold)' }}
            >
              Bhai ko tumhara pyaara sa virtual hug pohanch gaya!
            </p>
          )}
        </div>
      )}
    </section>
  );
};

/* ---------- 2. Hamari Yaadein Editorial Cards ---------- */
const MemoriesSection: React.FC = () => {
  const railRef = useRef<HTMLDivElement | null>(null);

  const scrollRail = (dir: -1 | 1) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section id="mem" className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p
            className="text-xs font-medium tracking-[0.24em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            Our story
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent">
            Hamari Yaadein
          </h2>
          <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
            Kuch yaadein jo hamesha dil mein rahengi.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll memories left"
            className="btn-ghost w-10 h-10 rounded-full grid place-items-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll memories right"
            className="btn-ghost w-10 h-10 rounded-full grid place-items-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pt-9 pb-5 -mx-5 px-5 no-scrollbar"
      >
        {MEMORIES.map((m) => (
          <article
            key={m.num}
            className="paper-card flex-none w-[min(290px,80vw)] snap-center rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1.5"
          >
            <div
              className="h-28 px-6 py-5 flex items-end justify-between text-white relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${m.c1}, ${m.c2})` }}
            >
              <span className="font-display text-4xl font-semibold leading-none tabular-nums drop-shadow-xs">
                {m.num}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/85">
                Chapter
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold mb-2">{m.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {m.desc}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

/* ---------- 2.5. Memory Lane Photo Slideshow ---------- */
const MemoryLaneSection: React.FC<{
  onViewedCountChange?: (count: number) => void;
}> = ({ onViewedCountChange }) => {
  const [slides, setSlides] = useState<MemoryLaneSlide[]>(MEMORY_LANE_SLIDES);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const seenIndicesRef = useRef<Set<number>>(new Set([0]));
  const [cardTilt, setCardTilt] = useState<{
    rx: number;
    ry: number;
    gx: number;
    gy: number;
    active: boolean;
  }>({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const addPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const total = slides.length;
  const activeSlide = slides[currentIdx] ?? slides[0];
  const onViewedCountRef = useRef(onViewedCountChange);
  onViewedCountRef.current = onViewedCountChange;

  useEffect(() => {
    seenIndicesRef.current.add(currentIdx);
    onViewedCountRef.current?.(seenIndicesRef.current.size);
  }, [currentIdx]);

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 11; // tilt left/right up to ±5.5deg
    const rx = (0.5 - py) * 9;  // tilt up/down up to ±4.5deg
    setCardTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handlePhotoMouseLeave = () => {
    setCardTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const goNext = () => {
    setCurrentIdx((prev) => (prev + 1) % total);
  };

  const goPrev = () => {
    setCurrentIdx((prev) => (prev - 1 + total) % total);
  };

  useEffect(() => {
    if (!autoPlay) return;
    const iv = window.setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % total);
    }, 4500);
    return () => window.clearInterval(iv);
  }, [autoPlay, total]);

  const handleAddOwnPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const newSlide: MemoryLaneSlide = {
          id: `custom-${Date.now()}`,
          title: 'Hani’s Special Photo',
          subtitle: 'Added Memory',
          caption: 'Ek aur khoobsurat lamha jo hamesha yaad rahega.',
          image: reader.result,
          fallbackC1: '#d9c5b2',
          fallbackC2: '#a93b52',
        };
        setSlides((prev) => {
          const next = [...prev, newSlide];
          setCurrentIdx(next.length - 1);
          return next;
        });
        triggerConfetti(undefined, undefined, 50);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const formatNum = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <section
      id="memory-lane"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Photo album
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Memory Lane
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Khaas lamhon ki tasveerein — arrows dabao aur har yaad ko phir se dekho.
      </p>

      <input
        ref={addPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={handleAddOwnPhoto}
        className="hidden"
      />

      <div
        className="photo-frame max-w-[780px] mx-auto mt-10 rounded-2xl p-3.5 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goNext();
          if (e.key === 'ArrowLeft') goPrev();
        }}
        tabIndex={0}
        aria-label="Memory Lane photo slideshow"
      >
        {/* Tactile 3D-Tilt & Scale Photo Card Stage */}
        <div
          onMouseMove={handlePhotoMouseMove}
          onMouseLeave={handlePhotoMouseLeave}
          className="group relative aspect-[4/3] w-full rounded-xl overflow-hidden select-none will-change-transform"
          style={{
            background: 'var(--surface)',
            transform: cardTilt.active
              ? `perspective(1100px) rotateX(${cardTilt.rx.toFixed(2)}deg) rotateY(${cardTilt.ry.toFixed(2)}deg) scale(1.025)`
              : 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)',
            transition: cardTilt.active
              ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease'
              : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 350ms ease',
            boxShadow: cardTilt.active
              ? '0 26px 52px -12px rgba(59, 31, 63, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.25)'
              : '0 8px 24px -10px rgba(59, 31, 63, 0.16)',
          }}
        >
          <div key={activeSlide.id} className="animate-fade-slide absolute inset-0">
            {!brokenIds[activeSlide.id] ? (
              <img
                src={activeSlide.image}
                alt={activeSlide.title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenIds((prev) => ({
                    ...prev,
                    [activeSlide.id]: true,
                  }))
                }
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center" style={{ color: 'var(--muted)' }}>
                <Camera className="w-9 h-9 mb-2 stroke-[1.5]" />
                <span className="font-display text-xl font-semibold">{activeSlide.title}</span>
              </div>
            )}

            {/* Dynamic Glossy Print Sheen following cursor */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: cardTilt.active ? 1 : 0,
                background: `radial-gradient(circle at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 35%, transparent 65%)`,
              }}
              aria-hidden="true"
            />

            {/* Measured contrast scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-left text-white">
              <div className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-white/80 tabular-nums">
                {formatNum(currentIdx + 1)} / {formatNum(total)} · {activeSlide.subtitle}
              </div>
              <h3 className="font-display text-xl sm:text-3xl font-semibold mt-1 text-balance">
                {activeSlide.title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-white/85 max-w-xl leading-relaxed">
                {activeSlide.caption}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous memory photo"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm grid place-items-center cursor-pointer border border-white/20 transition-all active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next memory photo"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm grid place-items-center cursor-pointer border border-white/20 transition-all active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Thumbnails & Controls */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3.5 px-1">
          <div className="flex items-center gap-2.5 overflow-x-auto max-w-full py-2 px-1 no-scrollbar">
            {slides.map((slide, idx) => {
              const isSelected = idx === currentIdx;
              const hoverTiltClass = idx % 2 === 0 ? 'hover:-rotate-3' : 'hover:rotate-3';
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`View photo ${idx + 1}: ${slide.title}`}
                  className={`relative w-14 h-11 sm:w-16 sm:h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer border-2 p-0 transition-all duration-300 ease-out hover:scale-110 hover:-translate-y-1 hover:shadow-[0_10px_18px_rgba(59,31,63,0.24)] ${hoverTiltClass} ${
                    isSelected
                      ? 'opacity-100 scale-105 shadow-[0_6px_14px_rgba(232,70,124,0.26)]'
                      : 'opacity-55 hover:opacity-100 border-transparent'
                  }`}
                  style={{
                    borderColor: isSelected ? 'var(--rose)' : 'transparent',
                    background: 'var(--surface)',
                  }}
                >
                  {!brokenIds[slide.id] && (
                    <img
                      src={slide.image}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              className="btn-ghost rounded-full px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoPlay ? 'Pause' : 'Slideshow'}
            </button>
            <button
              type="button"
              onClick={() => addPhotoInputRef.current?.click()}
              className="btn-ghost rounded-full px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Photo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------- 3. Hamari Chats (Authentic Messaging UI) ---------- */
const ChatsSection: React.FC<{ onChatsComplete?: () => void }> = ({ onChatsComplete }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const [visibleLines, setVisibleLines] = useState<ChatLine[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [runId, setRunId] = useState(1);
  const [showAllMode, setShowAllMode] = useState(false);
  const onCompleteRef = useRef(onChatsComplete);
  onCompleteRef.current = onChatsComplete;
  const completedOnceRef = useRef(false);

  const notifyChatsDone = () => {
    if (completedOnceRef.current) return;
    completedOnceRef.current = true;
    onCompleteRef.current?.();
  };

  useEffect(() => {
    if (runId === 0 || showAllMode) return;

    let cancelled = false;
    const timers: number[] = [];

    setVisibleLines([]);
    setIsTyping(false);

    const scheduleStep = (index: number) => {
      if (cancelled || index >= CHAT_MESSAGES.length) return;
      const line = CHAT_MESSAGES[index];

      if (line.sender === 'her') {
        setIsTyping(true);
        const t1 = window.setTimeout(() => {
          if (cancelled) return;
          setIsTyping(false);
          setVisibleLines((prev) => [...prev, line]);
          if (index === CHAT_MESSAGES.length - 1) {
            triggerConfetti(undefined, undefined, 60);
            notifyChatsDone();
          } else {
            const t2 = window.setTimeout(() => scheduleStep(index + 1), 620);
            timers.push(t2);
          }
        }, 520);
        timers.push(t1);
      } else {
        setVisibleLines((prev) => [...prev, line]);
        if (index === CHAT_MESSAGES.length - 1) {
          triggerConfetti(undefined, undefined, 60);
          notifyChatsDone();
        } else {
          const t2 = window.setTimeout(() => scheduleStep(index + 1), 620);
          timers.push(t2);
        }
      }
    };

    const startTimer = window.setTimeout(() => scheduleStep(0), 220);
    timers.push(startTimer);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [runId, showAllMode]);

  const handleShowAllChats = () => {
    setShowAllMode(true);
    setIsTyping(false);
    setVisibleLines(CHAT_MESSAGES);
    notifyChatsDone();
  };

  const handleReplayChats = () => {
    setShowAllMode(false);
    setRunId((n) => n + 1);
  };

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [visibleLines, isTyping]);

  return (
    <section
      id="chats"
      ref={sectionRef}
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Hamari baatein
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Hamari Chats
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Door rehte hain, par chats kabhi khatam nahi hoti.
      </p>

      {/* Realistic Phone Messaging Window */}
      <div className="photo-frame max-w-[390px] mx-auto mt-10 rounded-[32px] p-2.5">
        <div
          className="rounded-[24px] overflow-hidden"
          style={{ border: '1px solid var(--line)', background: 'var(--surface)' }}
        >
          {/* Chat Header */}
          <div
            className="flex items-center gap-3 px-4 py-3 text-left"
            style={{ background: 'var(--card)', borderBottom: '1px solid var(--line)' }}
          >
            <div
              className="w-9 h-9 rounded-full grid place-items-center text-white font-display font-semibold text-base shrink-0 shadow-[0_4px_12px_rgba(232,70,124,0.3)]"
              style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
            >
              H
            </div>
            <div>
              <div className="font-semibold text-sm leading-tight">Hani</div>
              <div className="text-[11px]" style={{ color: 'var(--rose)' }}>
                {isTyping ? 'typing...' : 'online'}
              </div>
            </div>
          </div>

          {/* Conversation Body */}
          <div
            ref={chatScrollRef}
            className="h-[390px] overflow-y-auto px-3.5 py-4 flex flex-col gap-2.5 text-left no-scrollbar"
          >
            <div className="self-center text-[11px] mb-1" style={{ color: 'var(--muted)' }}>
              15 December · 12:00 AM
            </div>

            {visibleLines.map((msg, idx) => {
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={`${runId}-${idx}`}
                  className={`animate-pop-in max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed shadow-xs ${
                    isMe ? 'self-end rounded-br-sm text-white' : 'self-start rounded-bl-sm'
                  }`}
                  style={
                    isMe
                      ? { background: 'linear-gradient(100deg, var(--rose), var(--vio))' }
                      : {
                          background: 'var(--card-strong)',
                          color: 'var(--ink)',
                          border: '1px solid var(--line)',
                        }
                  }
                >
                  <span>{msg.text}</span>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                      isMe ? 'text-white/80' : 'opacity-60'
                    }`}
                  >
                    <span>{CHAT_TIMESTAMPS[idx] || '12:03 AM'}</span>
                    {isMe && <CheckCheck className="w-3 h-3 text-amber-200" />}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div
                className="animate-pop-in self-start px-3.5 py-2 rounded-2xl rounded-bl-sm text-sm tracking-[3px]"
                style={{
                  background: 'var(--card-strong)',
                  color: 'var(--muted)',
                  border: '1px solid var(--line)',
                }}
              >
                ...
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {visibleLines.length < CHAT_MESSAGES.length && (
          <button
            type="button"
            onClick={handleShowAllChats}
            className="btn-primary rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            Saare Messages Dikhao
          </button>
        )}
        <button
          type="button"
          onClick={handleReplayChats}
          className="btn-ghost rounded-full px-6 py-2.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          Chat dobara chalao
        </button>
      </div>
    </section>
  );
};

/* ---------- 4. Khoobsurat Lamhe — Real Polaroid Prints Gallery ---------- */
const GallerySection: React.FC<{ onPhotoInteracted?: () => void }> = ({ onPhotoInteracted }) => {
  const [photos, setPhotos] = useState<Record<number, { url: string; caption: string }>>(
    DEFAULT_POLAROID_PHOTOS
  );
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetIdRef = useRef<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = uploadTargetIdRef.current;
    if (!file || targetId == null) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotos((prev) => ({
          ...prev,
          [targetId]: {
            url: reader.result as string,
            caption: prev[targetId]?.caption || `Moment ${targetId}`,
          },
        }));
        triggerConfetti(undefined, undefined, 45);
        onPhotoInteracted?.();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const triggerUpload = (slotId: number) => {
    uploadTargetIdRef.current = slotId;
    fileInputRef.current?.click();
  };

  const activePhoto = activeSlot !== null ? photos[activeSlot] : null;

  return (
    <section className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center">
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Polaroid wall
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Khoobsurat Lamhe
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Har Polaroid pe click karke view karo ya apni real photos replace / add karo.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 mt-12">
        {GALLERY_SLOTS.map((slot, idx) => {
          const photo = photos[slot.id];
          const tiltClass = POLAROID_TILTS[idx % POLAROID_TILTS.length];
          const tapeVariants = ['pink', 'lavender', 'butter', 'mint'] as const;
          const tapeVariant = tapeVariants[idx % tapeVariants.length];
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => {
                onPhotoInteracted?.();
                if (photo) setActiveSlot(slot.id);
                else triggerUpload(slot.id);
              }}
              className={`photo-frame group relative text-left p-2.5 pb-6 sm:p-3 sm:pb-7 rounded-2xl cursor-pointer transition-transform duration-300 hover:rotate-0 hover:-translate-y-2 ${tiltClass}`}
            >
              <CuteWashiTape
                variant={tapeVariant}
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 -rotate-2"
              />
              <div
                className="relative aspect-[4/4.3] w-full overflow-hidden rounded-xl"
                style={{ background: 'var(--surface)' }}
              >
                {photo ? (
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
                    style={{ color: 'var(--muted)' }}
                  >
                    <Camera className="w-7 h-7 stroke-[1.5] mb-2 opacity-70" />
                    <span className="text-xs font-medium">Add your photo</span>
                  </div>
                )}
              </div>

              <div className="mt-3 px-0.5 flex items-center justify-between gap-2">
                <span className="font-display italic text-sm truncate" style={{ color: 'var(--ink)' }}>
                  {photo ? photo.caption : slot.label}
                </span>
                <span className="text-[11px] tabular-nums shrink-0" style={{ color: 'var(--muted)' }}>
                  0{slot.id}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Clean Lightbox Modal */}
      {activeSlot !== null && activePhoto && (
        <div
          className="fixed inset-0 z-[180] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveSlot(null)}
        >
          <div
            className="paper-card max-w-lg w-full rounded-2xl overflow-hidden p-4 sm:p-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-display italic text-lg">{activePhoto.caption}</span>
              <button
                type="button"
                onClick={() => setActiveSlot(null)}
                aria-label="Close photo preview"
                className="btn-ghost w-9 h-9 rounded-full grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={activePhoto.url}
              alt={activePhoto.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[65vh] object-cover rounded-xl"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => triggerUpload(activeSlot)}
                className="btn-ghost rounded-full px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Replace with your photo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

/* ---------- 5. Cat Corner ---------- */
const CatCornerSection: React.FC<{
  onCatCountChange?: (count: number) => void;
}> = ({ onCatCountChange }) => {
  const [spoken, setSpoken] = useState<Record<string, string>>({});
  const spokenRef = useRef<Record<string, string>>({});

  const allWished = Object.keys(spoken).length === CAT_FAMILY.length;

  return (
    <section
      id="cat-corner"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Meet the family
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Cat Corner
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Teeno billiyon ko tap karo, wo tumhein meow ke saath birthday wish karengi.
      </p>

      <div className="grid grid-cols-3 gap-3 sm:gap-5 mt-10 max-w-[780px] mx-auto">
        {CAT_FAMILY.map((cat) => {
          const isHappy = Boolean(spoken[cat.name]);
          return (
            <button
              key={cat.name}
              type="button"
              onClick={(e) => {
                playMeowSound();
                const next = { ...spokenRef.current, [cat.name]: cat.wish };
                spokenRef.current = next;
                setSpoken(next);
                onCatCountChange?.(Object.keys(next).length);
                triggerConfetti(e.clientX, e.clientY, 45);
              }}
              className="paper-card rounded-2xl px-3 py-5 sm:p-6 text-center cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] select-none"
            >
              <CatIllustration
                color={cat.color}
                mood={isHappy ? 'happy' : 'curious'}
                withHat={isHappy}
                className="w-full max-w-[96px] mx-auto"
              />
              <strong className="block font-display text-base sm:text-lg font-semibold mt-2">
                {cat.name}
              </strong>
              <small
                className="block min-h-[34px] text-[11px] sm:text-xs mt-1 leading-snug"
                style={{ color: isHappy ? 'var(--rose)' : 'var(--muted)' }}
              >
                {spoken[cat.name] || 'Tap for a wish'}
              </small>
            </button>
          );
        })}
      </div>

      {allWished && (
        <p className="animate-pop-in mt-5 text-xs sm:text-sm font-semibold" style={{ color: 'var(--gold)' }}>
          Teeno cats ne mil kar Hani ko Happy Birthday wish kar diya!
        </p>
      )}
    </section>
  );
};

/* ---------- 6. Tum Khaas Ho ---------- */
const WhySpecialSection: React.FC = () => {
  return (
    <section className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center">
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Why you
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Tum Khaas Ho
      </h2>

      <div
        className="editorial-stationery rounded-3xl mt-10 max-w-[740px] mx-auto px-6 sm:px-10 py-3 text-left divide-y"
        style={{ borderColor: 'var(--line)' }}
      >
        {WHY_SPECIAL.map((reason, idx) => (
          <div
            key={reason}
            className="py-5 flex items-baseline gap-5"
            style={{ borderColor: 'var(--line)' }}
          >
            <span
              className="font-display text-xl sm:text-2xl font-semibold min-w-[34px] tabular-nums"
              style={{ color: 'var(--gold)' }}
            >
              0{idx + 1}
            </span>
            <span className="text-sm sm:text-base leading-relaxed">{reason}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------- 7. Wish Jar ---------- */
const WishJarSection: React.FC<{
  onWishOpened?: () => void;
  isNextUnlocked?: boolean;
}> = ({ onWishOpened }) => {
  const [wishIdx, setWishIdx] = useState<number | null>(null);
  const [seenWishes, setSeenWishes] = useState<number[]>([]);

  const openWish = () => {
    let next = Math.floor(Math.random() * JAR_WISHES.length);
    if (next === wishIdx) next = (next + 1) % JAR_WISHES.length;
    setWishIdx(next);
    setSeenWishes((prev) => (prev.includes(next) ? prev : [...prev, next]));
    playPopSound();
    triggerConfetti(undefined, undefined, 55);
    onWishOpened?.();
  };

  return (
    <section
      id="wish-jar"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Just for fun
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Wish Jar
      </h2>

      <div className="editorial-stationery rounded-[30px] max-w-[580px] mx-auto mt-9 px-6 py-10 sm:px-10">
        <div className="flex justify-center mb-3">
          <CuteRibbonBow size="md" />
        </div>
        <div
          key={wishIdx ?? 'empty'}
          className="animate-pop-in font-display italic font-normal text-xl sm:text-2xl leading-relaxed min-h-[82px] flex items-center justify-center mb-6"
        >
          {wishIdx === null ? 'Tap karke jar se ek pyari si wish nikalo' : `“${JAR_WISHES[wishIdx]}”`}
        </div>
        <button
          type="button"
          onClick={openWish}
          className="btn-primary rounded-full px-8 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          {wishIdx === null ? 'Open a wish' : 'Ek aur wish nikalo'}
        </button>
        {seenWishes.length > 0 && (
          <p className="mt-4 text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            {seenWishes.length} of {JAR_WISHES.length} wishes discovered
          </p>
        )}
      </div>
    </section>
  );
};
