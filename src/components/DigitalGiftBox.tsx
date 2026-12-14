import React, { useRef, useState } from 'react';
import { Gift, RotateCcw } from 'lucide-react';
import {
  DIGITAL_GIFT_CARDS,
  type DigitalGiftCard,
  type GiftIllustrationKind,
} from '../data/birthdayData';
import { setCatMood } from '../utils/catMood';
import { playPopSound, triggerConfetti } from '../utils/confetti';

const CLOSED_GIFT_IMG = '/src/assets/images/realistic_gift_closed_1795181845442.jpg';
const OPEN_GIFT_IMG = '/src/assets/images/realistic_gift_open_1795181843570.jpg';

interface DigitalGiftBoxProps {
  onGiftOpened?: () => void;
  isNextUnlocked?: boolean;
}

export const DigitalGiftBox: React.FC<DigitalGiftBoxProps> = ({
  onGiftOpened,
  isNextUnlocked = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [revealedCard, setRevealedCard] = useState<DigitalGiftCard | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [openedCount, setOpenedCount] = useState(0);
  const lastIndexRef = useRef<number>(-1);
  const timerRef = useRef<number | null>(null);

  const pickRandomCard = (): DigitalGiftCard => {
    let idx = Math.floor(Math.random() * DIGITAL_GIFT_CARDS.length);
    if (idx === lastIndexRef.current && DIGITAL_GIFT_CARDS.length > 1) {
      idx = (idx + 1) % DIGITAL_GIFT_CARDS.length;
    }
    lastIndexRef.current = idx;
    return DIGITAL_GIFT_CARDS[idx];
  };

  const openGiftBox = (originX?: number, originY?: number) => {
    if (isAnimating) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);

    setIsAnimating(true);
    setIsOpen(true);
    playPopSound();

    triggerConfetti(
      originX ?? window.innerWidth / 2,
      originY ?? window.innerHeight / 2.2,
      115
    );

    timerRef.current = window.setTimeout(() => {
      const nextCard = pickRandomCard();
      setRevealedCard(nextCard);
      setRevealKey((k) => k + 1);
      setIsAnimating(false);
      setCatMood('happy', {
        line: `Ooh! "${nextCard.title}" gift mila, Hani!`,
        durationMs: 4200,
      });
      setOpenedCount((prev) => prev + 1);
      onGiftOpened?.();
    }, 380);
  };

  const openAnotherGift = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isAnimating) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);

    setIsAnimating(true);
    setIsOpen(false);
    setRevealedCard(null);

    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top;

    timerRef.current = window.setTimeout(() => {
      setIsOpen(true);
      playPopSound();
      triggerConfetti(cx, cy, 110);
      timerRef.current = window.setTimeout(() => {
        const nextCard = pickRandomCard();
        setRevealedCard(nextCard);
        setRevealKey((k) => k + 1);
        setIsAnimating(false);
        setCatMood('happy', {
          line: `Ek aur gift! "${nextCard.title}" — sab tumhara hai!`,
          durationMs: 4200,
        });
        setOpenedCount((prev) => prev + 1);
        onGiftOpened?.();
      }, 380);
    }, 340);
  };

  const closeBox = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsAnimating(false);
    setIsOpen(false);
    setRevealedCard(null);
  };

  const cardNumber = revealedCard
    ? DIGITAL_GIFT_CARDS.findIndex((c) => c.id === revealedCard.id) + 1
    : 0;

  return (
    <section
      id="gift-box"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Unwrap a blessing
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center text-balance">
        Digital Gift Box
      </h2>
      <p
        className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed"
        style={{ color: 'var(--muted)' }}
      >
        Linen gift box pe click karo — har baar ek nayi Birthday Wish ya Lucky Blessing card
        niklega.
      </p>
      {!isNextUnlocked && openedCount === 0 && (
        <p className="mt-2.5 text-xs sm:text-sm font-medium" style={{ color: 'var(--rose)' }}>
          Ek gift card unwrap karo — agla Digital Guestbook foran khul jayega!
        </p>
      )}

      {/* Photorealistic 3D-Perspective Interactive Gift Box */}
      <div className="mt-10 flex flex-col items-center">
        <div className="gift-stage-3d w-full max-w-[440px]">
          <button
            type="button"
            onClick={(e) => {
              if (!isOpen) {
                openGiftBox(e.clientX, e.clientY);
              } else {
                openAnotherGift(e);
              }
            }}
            aria-label={isOpen ? 'Open another birthday wish card' : 'Click to open gift box'}
            className={`gift-photo-tilt photo-frame group relative block w-full rounded-2xl p-3 bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 ${
              isOpen ? '' : 'animate-gift-wiggle'
            }`}
            style={{ background: 'var(--card-strong)' }}
          >
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden">
              {/* Closed Studio Gift Box Photo */}
              <img
                src={CLOSED_GIFT_IMG}
                alt="Closed dusty-rose linen birthday gift box with silk champagne ribbon"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                  isOpen
                    ? 'opacity-0 -translate-y-4 scale-105'
                    : 'opacity-100 translate-y-0 scale-100 group-hover:scale-[1.02]'
                }`}
              />

              {/* Opened Studio Gift Box Photo */}
              <img
                src={OPEN_GIFT_IMG}
                alt="Opened dusty-rose linen birthday gift box with ivory tissue paper and dried rosebuds"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                  isOpen
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-3 scale-95'
                }`}
              />

              {/* Subtle bottom scrim hint */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent flex items-end justify-center pb-3.5">
                <span className="text-xs font-medium tracking-wide text-white/95">
                  {isOpen ? 'Click to unwrap another card' : 'Click ribbon to unwrap'}
                </span>
              </div>
            </div>
          </button>
        </div>

        {!isOpen && (
          <button
            type="button"
            onClick={(e) => openGiftBox(e.clientX, e.clientY)}
            className="btn-primary mt-7 rounded-full px-8 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Gift className="w-4 h-4" />
            Gift Box Kholo
          </button>
        )}

        {/* Revealed Colorful Celebration Card */}
        {revealedCard && (
          <div
            key={revealKey}
            className="animate-card-reveal paper-card max-w-[580px] w-full mx-auto mt-7 rounded-3xl overflow-hidden text-center"
            style={{ background: 'var(--card-strong)' }}
          >
            {/* Colorful Top Accent Strip */}
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${revealedCard.accent1}, ${revealedCard.accent2})`,
              }}
            />

            <div className="px-6 py-8 sm:px-10 sm:py-10">
              {/* Category Metadata */}
              <div
                className="text-xs font-semibold tracking-[0.2em] uppercase tabular-nums"
                style={{ color: revealedCard.accent1 }}
              >
                {revealedCard.category} · 0{cardNumber} / 0{DIGITAL_GIFT_CARDS.length}
              </div>

              {/* Vibrant Tinted Custom Illustration Badge */}
              <div
                className="w-28 h-28 mx-auto my-5 rounded-full grid place-items-center shadow-[0_10px_24px_rgba(232,70,124,0.16)]"
                style={{
                  background: `linear-gradient(135deg, ${revealedCard.accent1}24, ${revealedCard.accent2}24)`,
                  border: `1.5px solid ${revealedCard.accent1}45`,
                }}
              >
                <GiftCardIllustration
                  kind={revealedCard.illustration}
                  c1={revealedCard.accent1}
                  c2={revealedCard.accent2}
                />
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-balance">
                {revealedCard.title}
              </h3>

              <p
                className="mt-3.5 text-sm sm:text-base leading-relaxed max-w-md mx-auto"
                style={{ color: 'var(--muted)' }}
              >
                {revealedCard.message}
              </p>

              <p
                className="font-display italic text-base sm:text-lg mt-5 pt-5 max-w-md mx-auto"
                style={{
                  color: 'var(--ink)',
                  borderTop: '1px solid var(--line)',
                }}
              >
                &ldquo;{revealedCard.blessingNote}&rdquo;
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openAnotherGift}
                  disabled={isAnimating}
                  className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Gift className="w-4 h-4" />
                  Ek aur Gift kholo
                </button>
                <button
                  type="button"
                  onClick={closeBox}
                  className="btn-ghost rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Box band karo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/* =========================================================
   VIBRANT FULL-COLOR CUSTOM BLESSING ILLUSTRATIONS
   ========================================================= */
const GiftCardIllustration: React.FC<{
  kind: GiftIllustrationKind;
  c1: string;
  c2: string;
}> = ({ kind, c1, c2 }) => {
  switch (kind) {
    case 'star-moon':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <path
            d="M46 14a25 25 0 1 0 22 36 19.5 19.5 0 1 1-22-36Z"
            fill={c1}
          />
          <path
            d="M57 17l2.8 7.2L67 27l-7.2 2.8L57 37l-2.8-7.2L47 27l7.2-2.8Z"
            fill="#ffd166"
          />
          <circle cx="21" cy="23" r="2.6" fill={c2} />
          <circle cx="62" cy="46" r="2.2" fill={c2} />
        </svg>
      );

    case 'floral-bouquet':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <path
            d="M40 66V35M40 56L26 39M40 56L54 39"
            stroke="#52b788"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M30 53c-6-2-8-6-7-11 5 0 9 3 10 8M50 53c6-2 8-6 7-11-5 0-9 3-10 8"
            fill="#74c69d"
          />
          <circle cx="25" cy="34" r="8" fill={c2} />
          <circle cx="55" cy="34" r="8" fill={c2} />
          <circle cx="40" cy="26" r="11" fill={c1} />
          <circle cx="40" cy="26" r="4.5" fill="#ffd166" />
          <circle cx="25" cy="34" r="3" fill="#fff4f7" />
          <circle cx="55" cy="34" r="3" fill="#fff4f7" />
        </svg>
      );

    case 'golden-crown':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <path
            d="M15 55L11 27l17 13 12-20 12 20 17-13-4 28Z"
            fill="#ffd166"
            stroke={c1}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="15" y="55" width="50" height="7" rx="3.5" fill={c1} />
          <circle cx="40" cy="17" r="3.4" fill={c1} />
          <circle cx="11" cy="24" r="3" fill={c2} />
          <circle cx="69" cy="24" r="3" fill={c2} />
          <circle cx="40" cy="44" r="3.5" fill={c2} />
        </svg>
      );

    case 'teacup-joy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <path
            d="M31 27c-2-5 2-9 0-13M40 25c-2-5 2-9 0-13M49 27c-2-5 2-9 0-13"
            stroke={c2}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M20 34h36v15a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16Z"
            fill={c1}
          />
          <path
            d="M56 38h5a7 7 0 0 1 0 14h-5"
            stroke={c1}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path d="M38 43c1.5-2.5 5-2.5 5 1 0 2.5-5 5.5-5 5.5s-5-3-5-5.5c0-3.5 3.5-3.5 5-1Z" fill="#fff4f7" />
          <rect x="15" y="66" width="48" height="4.5" rx="2.25" fill="#ffd166" />
        </svg>
      );

    case 'lucky-charm':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <circle cx="31" cy="31" r="11" fill={c1} />
          <circle cx="49" cy="31" r="11" fill={c2} />
          <circle cx="31" cy="49" r="11" fill={c2} />
          <circle cx="49" cy="49" r="11" fill={c1} />
          <path
            d="M40 29l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
            fill="#ffd166"
          />
          <path d="M40 60c1.5 6 5 9 11 10" stroke="#52b788" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'cat-balloon':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" aria-hidden="true">
          <path d="M26 35c2 8 7 13 10 16M54 33c-2 8-7 13-10 16" stroke={c2} strokeWidth="2" />
          <ellipse cx="26" cy="24" rx="9" ry="11.5" fill={c1} />
          <ellipse cx="54" cy="22" rx="9" ry="11.5" fill="#ffd166" />
          <ellipse cx="23" cy="20" rx="2.2" ry="3.5" fill="rgba(255,255,255,0.55)" />
          <ellipse cx="51" cy="18" rx="2.2" ry="3.5" fill="rgba(255,255,255,0.65)" />
          <path
            d="M27 52l2-11 9 6h4l9-6 2 11a14 14 0 0 1-26 0Z"
            fill="#f4a259"
          />
          <circle cx="35" cy="54" r="1.8" fill="#3b1f3f" />
          <circle cx="45" cy="54" r="1.8" fill="#3b1f3f" />
          <path d="M38 58h4l-2 2.2Z" fill="#e8467c" />
        </svg>
      );
  }
};
