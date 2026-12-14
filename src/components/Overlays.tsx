import React, { useEffect, useState } from 'react';
import { Gift, Sparkles, Wind } from 'lucide-react';
import { BIRTHDAY_TARGET_TIMESTAMP } from '../data/birthdayData';
import {
  playFireworksFizzleSound,
  playMeowSound,
  playPopSound,
  triggerConfetti,
  triggerFireworksShow,
} from '../utils/confetti';
import { CatIllustration } from './CatSvg';
import { CuteRibbonBow } from './CuteDecor';
import { FloatingWishesBackground } from './FloatingWishesBackground';
import { HomePreWishesPanel } from './HomePreWishesPanel';

const CLOSED_GIFT_IMG = '/src/assets/images/realistic_gift_closed_1795181845442.jpg';
const OPEN_GIFT_IMG = '/src/assets/images/realistic_gift_open_1795181843570.jpg';

const OVERLAY_STARS = [
  { left: '10%', top: '16%', size: 15, delay: '0s', char: '♥', color: '#ff85b3' },
  { left: '84%', top: '18%', size: 16, delay: '0.8s', char: '✦', color: '#ffd166' },
  { left: '16%', top: '76%', size: 14, delay: '1.4s', char: '✦', color: '#c4b0ff' },
  { left: '88%', top: '72%', size: 15, delay: '0.4s', char: '♥', color: '#ff85b3' },
  { left: '24%', top: '28%', size: 13, delay: '1.9s', char: '✦', color: '#ffd166' },
  { left: '76%', top: '34%', size: 14, delay: '1.1s', char: '♥', color: '#c4b0ff' },
];

interface CountdownLockScreenProps {
  onUnlock: () => void;
  floatingWishesEnabled?: boolean;
  onToggleFloatingWishes?: () => void;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export const CountdownLockScreen: React.FC<CountdownLockScreenProps> = ({
  onUnlock,
  floatingWishesEnabled = true,
  onToggleFloatingWishes,
}) => {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, BIRTHDAY_TARGET_TIMESTAMP - Date.now())
  );

  const isBeforeBirthday = remaining > 0;

  useEffect(() => {
    const tick = () => {
      const diff = BIRTHDAY_TARGET_TIMESTAMP - Date.now();
      if (diff <= 0) {
        setRemaining(0);
        triggerConfetti(window.innerWidth / 2, window.innerHeight / 2.4, 150);
        onUnlock();
      } else {
        setRemaining(diff);
      }
    };
    const iv = window.setInterval(tick, 1000);
    return () => window.clearInterval(iv);
  }, [onUnlock]);

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const [catMeow, setCatMeow] = useState(false);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start lg:items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto"
      style={{ background: 'radial-gradient(950px 680px at 50% 20%, var(--bg2), var(--bg))' }}
    >
      {/* Ambient Soft Twinkling Pastel Hearts & Sparkles */}
      {OVERLAY_STARS.map((s, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="animate-star-twinkle pointer-events-none fixed select-none"
          style={{
            left: s.left,
            top: s.top,
            fontSize: `${s.size}px`,
            color: s.color,
            animationDelay: s.delay,
          }}
        >
          {s.char}
        </span>
      ))}

      {/* Subtle Floating Wishes Background */}
      {floatingWishesEnabled && <FloatingWishesBackground variant="countdown" />}

      {onToggleFloatingWishes && (
        <button
          type="button"
          onClick={onToggleFloatingWishes}
          aria-pressed={floatingWishesEnabled}
          aria-label={
            floatingWishesEnabled
              ? 'Hide floating background wishes'
              : 'Show floating background wishes'
          }
          title={
            floatingWishesEnabled ? 'Hide floating wishes feed' : 'Show floating wishes feed'
          }
          className="btn-ghost fixed right-4 bottom-4 z-[25] h-9 rounded-full px-3 hidden xl:inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
          style={{
            color: floatingWishesEnabled ? 'var(--rose)' : 'var(--muted)',
          }}
        >
          <Wind className="w-3.5 h-3.5 shrink-0" />
          <span>{floatingWishesEnabled ? 'Bg Wishes: On' : 'Bg Wishes: Off'}</span>
        </button>
      )}

      <div className="relative z-[10] w-full max-w-[1140px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch my-auto py-8 lg:py-4">
        <div className="lg:col-span-6 editorial-stationery relative w-full rounded-3xl p-6 sm:p-9 text-center flex flex-col justify-center">
          <button
            type="button"
            onClick={(e) => {
              playMeowSound();
              triggerConfetti(e.clientX, e.clientY, 50);
              setCatMeow(true);
              window.setTimeout(() => setCatMeow(false), 2400);
            }}
            aria-label="Click cat to hear a playful meow"
            title="Tap me for a meow!"
            className="animate-cat-bob absolute -top-10 right-6 w-16 sm:w-20 bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full transition-transform hover:scale-110 active:scale-95"
          >
            {catMeow && (
              <span
                className="animate-pop-in absolute bottom-[calc(100%+6px)] right-0 w-max px-3 py-1.5 rounded-xl text-[11px] font-medium shadow-md pointer-events-none"
                style={{
                  background: 'var(--card-strong)',
                  color: 'var(--ink)',
                  border: '1px solid var(--line)',
                }}
              >
                Meow! Surprise tayyar hai, Hani!
              </span>
            )}
            <div className="drop-shadow-[0_12px_18px_rgba(232,70,124,0.24)]">
              <CatIllustration color="#f4a259" mood={catMeow ? 'happy' : 'curious'} withHat />
            </div>
          </button>

          <div className="flex justify-center mb-2">
            <CuteRibbonBow size="md" />
          </div>

          <button
            type="button"
            onClick={(e) => {
              playPopSound();
              triggerConfetti(e.clientX, e.clientY, 45);
            }}
            aria-label="Tap gift preview for birthday sparkles"
            className="animate-gift-wiggle photo-frame block rounded-3xl overflow-hidden aspect-[4/3] max-w-[260px] mx-auto mb-5 p-0 border-0 cursor-pointer"
          >
            <img
              src={CLOSED_GIFT_IMG}
              alt="Wrapped birthday gift box for Hani"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>

          <p
            className="text-xs font-semibold tracking-[0.24em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            15 December · Birthday Surprise
          </p>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2 heading-accent-center text-balance hero-gradient-text">
            Happy Birthday, Hani
          </h1>

          <p
            className="mt-4 text-sm leading-relaxed max-w-md mx-auto"
            style={{ color: 'var(--muted)' }}
          >
            Tumhare liye bhai ne dil se ek khaas birthday surprise banaya hai — 3D cake, aasman
            bhare fireworks, songs, dil se letter aur bohot saari yaadein!
          </p>

          {isBeforeBirthday && (
            <div
              className="grid grid-cols-4 divide-x my-5 py-3.5 rounded-2xl tabular-nums"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              {[
                { val: pad2(days), label: 'Days' },
                { val: pad2(hours), label: 'Hours' },
                { val: pad2(minutes), label: 'Minutes' },
                { val: pad2(seconds), label: 'Seconds' },
              ].map((box) => (
                <div key={box.label} className="px-2" style={{ borderColor: 'var(--line)' }}>
                  <strong
                    className="block font-display text-2xl sm:text-3xl font-semibold leading-none"
                    style={{ color: 'var(--rose)' }}
                  >
                    {box.val}
                  </strong>
                  <span
                    className="block mt-1.5 text-[10px] tracking-[0.12em] uppercase"
                    style={{ color: 'var(--muted)' }}
                  >
                    {box.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Direct 1-Click Entry Button — Zero Login Required */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                triggerConfetti(window.innerWidth * 0.35, window.innerHeight * 0.42, 95);
                triggerConfetti(window.innerWidth * 0.65, window.innerHeight * 0.42, 95);
                onUnlock();
              }}
              className="btn-primary rounded-full px-8 py-3.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              Birthday Surprise Kholo
            </button>
          </div>

          <p className="mt-5 text-xs font-medium" style={{ color: 'var(--muted)' }}>
            Dil se pyaar aur duaon ke saath — Tumhara bhai
          </p>
        </div>

        {/* Pre-Birthday Wishes Wall & Composer (Local, Instant, Zero Login) */}
        <div className="lg:col-span-6 flex">
          <HomePreWishesPanel />
        </div>
      </div>
    </div>
  );
};

interface GiftIntroOverlayProps {
  onOpened: () => void;
}

export const GiftIntroOverlay: React.FC<GiftIntroOverlayProps> = ({ onOpened }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    playPopSound();
    triggerConfetti(window.innerWidth * 0.35, window.innerHeight * 0.4, 115);
    window.setTimeout(() => {
      triggerConfetti(window.innerWidth * 0.65, window.innerHeight * 0.38, 115);
    }, 180);
    window.setTimeout(() => {
      onOpened();
      window.scrollTo({ top: 0 });
      playFireworksFizzleSound();
      triggerFireworksShow('standard');
    }, 950);
  };

  return (
    <div
      className={`fixed inset-0 z-[110] flex items-center justify-center p-5 sm:p-8 transition-opacity duration-700 ${
        opening ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ background: 'radial-gradient(850px 620px at 50% 25%, var(--bg2), var(--bg))' }}
    >
      {/* Ambient Soft Twinkling Pastel Hearts & Sparkles */}
      {OVERLAY_STARS.map((s, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="animate-star-twinkle pointer-events-none fixed select-none"
          style={{
            left: s.left,
            top: s.top,
            fontSize: `${s.size}px`,
            color: s.color,
            animationDelay: s.delay,
          }}
        >
          {s.char}
        </span>
      ))}

      <div className="editorial-stationery relative max-w-[500px] w-full rounded-[30px] p-6 sm:p-10 text-center">
        {/* Cute Peeking Birthday Cat */}
        <div
          className="animate-cat-bob pointer-events-none absolute -top-10 left-6 w-16 drop-shadow-[0_10px_16px_rgba(241,82,139,0.26)]"
          aria-hidden="true"
        >
          <CatIllustration color="#f4a259" mood={opening ? 'happy' : 'curious'} withHat />
        </div>

        <div className="flex justify-center mb-3">
          <CuteRibbonBow size="md" />
        </div>

        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open birthday gift box"
          className={`gift-stage-3d block w-full max-w-[340px] mx-auto bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-2xl ${
            opening ? '' : 'animate-gift-wiggle'
          }`}
        >
          <div className="gift-photo-tilt photo-frame relative aspect-[4/3] rounded-2xl overflow-hidden">
            <img
              src={CLOSED_GIFT_IMG}
              alt="Linen birthday gift box tied with silk gold ribbon"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                opening ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
              }`}
            />
            <img
              src={OPEN_GIFT_IMG}
              alt="Opened birthday gift box with dried roses and ivory tissue paper"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                opening ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            />
            {!opening && (
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent flex items-end justify-center pb-3">
                <span className="text-xs font-medium text-white/95 tracking-wide">
                  Tap ribbon to unwrap
                </span>
              </div>
            )}
          </div>
        </button>

        <p
          className="mt-6 text-xs font-semibold tracking-[0.24em] uppercase"
          style={{ color: 'var(--gold)' }}
        >
          For Hani · From Bhai
        </p>

        <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2 heading-accent-center text-balance hero-gradient-text">
          Hani, ek khaas surprise hai
        </h2>

        <p className="mt-4 mb-7 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
          Tumhare liye bhai ne dil se kuch banaya hai — music, sky fireworks, 3D cake, memories,
          games aur gifts. Ribbon kholne ke liye box pe tap karo!
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleOpen}
            className="btn-primary rounded-full px-9 py-3.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Gift className="w-4 h-4" />
            Gift kholo
          </button>
        </div>
      </div>
    </div>
  );
};
