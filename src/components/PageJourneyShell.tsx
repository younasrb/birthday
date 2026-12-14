import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  Pause,
  Sparkles,
  X,
} from 'lucide-react';
import { CuteRibbonBow } from './CuteDecor';

export interface BirthdayPageDef {
  index: number;
  slug: string;
  title: string;
  shortLabel: string;
  taskHint: string;
  /** If > 0, automatically opens the next page after this delay on FIRST completion (with Cancel option). */
  autoAdvanceMs: number;
}

export const BIRTHDAY_PAGES: BirthdayPageDef[] = [
  {
    index: 0,
    slug: 'welcome',
    title: 'Welcome, Hani',
    shortLabel: 'Welcome',
    taskHint: 'Start Celebration button dabao aur birthday safar shuru karo',
    autoAdvanceMs: 0,
  },
  {
    index: 1,
    slug: 'cake',
    title: '3D Birthday Cake',
    shortLabel: '3D Cake',
    taskHint: 'Saari 5 candles bujhao — fireworks ke saath agla page khulega',
    autoAdvanceMs: 4600,
  },
  {
    index: 2,
    slug: 'code-portrait',
    title: 'Hani in Living Code',
    shortLabel: 'Code Portrait',
    taskHint: 'Code Portrait compile hone do aur cursor hila kar magic dekho',
    autoAdvanceMs: 0,
  },
  {
    index: 3,
    slug: 'letter',
    title: 'Dil Se Letter',
    shortLabel: 'Dil Se Letter',
    taskHint: 'Wax seal tod kar bhai ka Dil Se letter kholo aur parho',
    autoAdvanceMs: 0,
  },
  {
    index: 4,
    slug: 'memories',
    title: 'Memory Lane & Photos',
    shortLabel: 'Memories',
    taskHint: 'Memory Lane par agli photo dekho ya koi Polaroid kholo',
    autoAdvanceMs: 0,
  },
  {
    index: 5,
    slug: 'chats',
    title: 'Hamari Chats',
    shortLabel: 'Hamari Chats',
    taskHint: 'Midnight birthday chat poori dekho (ya Saare Messages Dikhao dabao)',
    autoAdvanceMs: 2800,
  },
  {
    index: 6,
    slug: 'cats-jar',
    title: 'Cat Corner & Wish Jar',
    shortLabel: 'Cats & Wishes',
    taskHint: 'Wish Jar se ek pyari si birthday wish nikalo',
    autoAdvanceMs: 2800,
  },
  {
    index: 7,
    slug: 'fun-zone',
    title: 'Fun Zone',
    shortLabel: 'Fun Zone',
    taskHint: 'Apni pasand ki koi bhi 1 activity, game ya quiz khelo',
    autoAdvanceMs: 0,
  },
  {
    index: 8,
    slug: 'gift-box',
    title: 'Digital Gift Box',
    shortLabel: 'Gift Box',
    taskHint: 'Gift Box par tap karke apna birthday blessing card kholo',
    autoAdvanceMs: 3200,
  },
  {
    index: 9,
    slug: 'guestbook',
    title: 'Digital Guestbook',
    shortLabel: 'Guestbook',
    taskHint: 'Guestbook mein ek pyari si birthday wish likh kar save karo',
    autoAdvanceMs: 2800,
  },
  {
    index: 10,
    slug: 'dua-promise',
    title: 'Meri Dua & Pinky Promise',
    shortLabel: 'Dua & Promise',
    taskHint: 'Pinky Promise button ko 2 seconds daba kar rakho',
    autoAdvanceMs: 3800,
  },
  {
    index: 11,
    slug: 'keepsake',
    title: 'Signed Keepsake & Finale',
    shortLabel: 'Keepsake Finale',
    taskHint: 'Final Grand Celebration — apna Signed Card banao aur bhai ko jawab do!',
    autoAdvanceMs: 0,
  },
];

interface PageTopBarProps {
  currentPage: number;
  maxUnlockedPage: number;
  onSelectPage: (pageIndex: number) => void;
  onFireworks: () => void;
}

export const PageTopBar: React.FC<PageTopBarProps> = ({
  currentPage,
  maxUnlockedPage,
  onSelectPage,
  onFireworks,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const activeDef = BIRTHDAY_PAGES[currentPage] ?? BIRTHDAY_PAGES[0];
  const progressPct = ((currentPage + 1) / BIRTHDAY_PAGES.length) * 100;

  useEffect(() => {
    if (!drawerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setDrawerOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <header
      className="sticky top-0 z-[65] backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg) 90%, transparent)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 relative">
        {/* Zone 1: Clean Wordmark with Cute Mini Ribbon Bow */}
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onSelectPage(0);
          }}
          className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-1.5"
          style={{ color: 'var(--ink)' }}
        >
          <CuteRibbonBow size="sm" />
          <span>For Hani</span>
        </button>

        {/* Zone 2: Clean Multi-Page Switcher */}
        <div ref={drawerRef} className="relative flex items-center justify-center min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-expanded={drawerOpen}
            aria-label="Open birthday pages menu"
            className="btn-ghost rounded-full px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer max-w-[230px] sm:max-w-[340px]"
          >
            <span
              className="tabular-nums font-semibold shrink-0"
              style={{ color: 'var(--gold)' }}
            >
              {pad2(currentPage + 1)}/{pad2(BIRTHDAY_PAGES.length)}
            </span>
            <span className="truncate" style={{ color: 'var(--ink)' }}>
              {activeDef.shortLabel}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                drawerOpen ? 'rotate-180' : ''
              }`}
              style={{ color: 'var(--muted)' }}
            />
          </button>

          {drawerOpen && (
            <div
              role="menu"
              aria-label="All birthday pages"
              className="animate-pop-in editorial-stationery fixed sm:absolute top-[70px] sm:top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[min(94vw,420px)] rounded-2xl p-3.5 shadow-2xl text-left z-[90]"
            >
              <div
                className="flex items-center justify-between pb-2.5 mb-2 px-1"
                style={{ borderBottom: '1px solid var(--line)' }}
              >
                <div>
                  <div
                    className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: 'var(--gold)' }}
                  >
                    Birthday Pages
                  </div>
                  <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
                    {maxUnlockedPage + 1} of {BIRTHDAY_PAGES.length} pages unlocked
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close pages menu"
                  className="w-7 h-7 rounded-full grid place-items-center bg-transparent border-0 cursor-pointer opacity-70 hover:opacity-100"
                  style={{ color: 'var(--muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[62vh] overflow-y-auto space-y-1 pr-0.5 no-scrollbar">
                {BIRTHDAY_PAGES.map((pg) => {
                  const isCurrent = pg.index === currentPage;
                  const isUnlocked = pg.index <= maxUnlockedPage;
                  const isDone = pg.index < maxUnlockedPage;
                  return (
                    <button
                      key={pg.slug}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectPage(pg.index);
                        if (isUnlocked) setDrawerOpen(false);
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 text-left border-0 cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-pink-500/12 dark:bg-pink-400/15'
                          : isUnlocked
                            ? 'bg-transparent hover:bg-black/5 dark:hover:bg-white/5'
                            : 'bg-transparent opacity-50 hover:opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold tabular-nums shrink-0"
                          style={
                            isDone
                              ? { background: 'rgba(22, 160, 133, 0.14)', color: '#16a085' }
                              : isCurrent
                                ? {
                                    background: 'linear-gradient(135deg, var(--rose), var(--vio))',
                                    color: '#ffffff',
                                  }
                                : { background: 'var(--surface)', color: 'var(--muted)' }
                          }
                        >
                          {isDone ? <Check className="w-3.5 h-3.5" /> : pad2(pg.index + 1)}
                        </span>
                        <span
                          className="text-xs sm:text-sm font-medium truncate"
                          style={{ color: isCurrent ? 'var(--rose)' : 'var(--ink)' }}
                        >
                          {pg.title}
                        </span>
                      </div>

                      <span className="text-[11px] shrink-0" style={{ color: 'var(--muted)' }}>
                        {isCurrent ? (
                          <span className="font-semibold" style={{ color: 'var(--rose)' }}>
                            Current
                          </span>
                        ) : isDone ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            Open
                          </span>
                        ) : isUnlocked ? (
                          <span style={{ color: 'var(--gold)' }}>Ready</span>
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onFireworks}
            className="btn-primary rounded-full px-4 sm:px-5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fireworks</span>
          </button>
        </div>
      </div>

      {/* Cute Pastel Rainbow Page Journey Progress Line */}
      <div className="h-[3px] w-full" style={{ background: 'var(--line)' }} aria-hidden="true">
        <div
          className="h-full transition-[width] duration-500 ease-out rounded-r-full"
          style={{
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, #ff7aa8, #ffd166, #c4b0ff, #96e6d3)',
          }}
        />
      </div>
    </header>
  );
};

interface PageFooterNavProps {
  currentPage: number;
  maxUnlockedPage: number;
  autoAdvanceSec: number | null;
  onCancelAutoAdvance: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const PageFooterNav: React.FC<PageFooterNavProps> = ({
  currentPage,
  maxUnlockedPage,
  autoAdvanceSec,
  onCancelAutoAdvance,
  onPrev,
  onNext,
}) => {
  const currentDef = BIRTHDAY_PAGES[currentPage];
  const prevDef = currentPage > 0 ? BIRTHDAY_PAGES[currentPage - 1] : null;
  const nextDef = currentPage < BIRTHDAY_PAGES.length - 1 ? BIRTHDAY_PAGES[currentPage + 1] : null;
  const isNextUnlocked = nextDef ? maxUnlockedPage >= nextDef.index : false;

  // On Welcome (Page 0) or Finale (last page), keep navigation super light
  if (!currentDef) return null;

  return (
    <div className="relative z-[2] max-w-[960px] mx-auto px-5 pb-28 sm:pb-24 pt-4">
      {/* Celebratory Auto-Opening Banner when Activity Just Finished */}
      {nextDef && autoAdvanceSec !== null && autoAdvanceSec > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in editorial-stationery rounded-2xl px-5 py-4 mb-5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 text-left">
            <span
              className="w-9 h-9 rounded-full grid place-items-center text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
            >
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Activity poori ho gayi! Agla page khul raha hai...
              </div>
              <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
                Page {nextDef.index + 1}: <strong style={{ color: 'var(--rose)' }}>{nextDef.title}</strong> ({autoAdvanceSec}s)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancelAutoAdvance}
              className="btn-ghost rounded-full px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" />
              Yahan Ruko
            </button>
            <button
              type="button"
              onClick={onNext}
              className="btn-primary rounded-full px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              Abhi Kholo
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Clean Previous / Status / Next Page Bar */}
      <div
        className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{ borderTop: '1px solid var(--line)' }}
      >
        {/* Previous Page Button */}
        <div className="w-full sm:w-auto flex justify-start">
          {prevDef ? (
            <button
              type="button"
              onClick={onPrev}
              className="btn-ghost rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{prevDef.shortLabel}</span>
            </button>
          ) : (
            <span className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
              Page 01 of {BIRTHDAY_PAGES.length}
            </span>
          )}
        </div>

        {/* Center Status Hint */}
        {nextDef && !isNextUnlocked && (
          <p
            className="text-xs sm:text-sm text-center max-w-md leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            <strong style={{ color: 'var(--rose)' }}>Agla page kholne ke liye:</strong>{' '}
            {currentDef.taskHint}
          </p>
        )}

        {/* Next Page Action Button */}
        <div className="w-full sm:w-auto flex justify-end">
          {nextDef ? (
            isNextUnlocked ? (
              <button
                type="button"
                onClick={onNext}
                className="btn-primary rounded-full px-7 py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Agla Page: {nextDef.shortLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                className="btn-ghost rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer opacity-60 hover:opacity-85 whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" style={{ color: 'var(--rose)' }} />
                <span>Next: {nextDef.shortLabel}</span>
              </button>
            )
          ) : (
            <span className="text-xs font-semibold" style={{ color: 'var(--gold)' }}>
              Sab {BIRTHDAY_PAGES.length} Pages Poore Ho Gaye!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
