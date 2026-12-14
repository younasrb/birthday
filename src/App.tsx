/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Cat,
  Check,
  Lock,
  MessageSquareHeart,
  Moon,
  PartyPopper,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { Atmosphere } from './components/Atmosphere';
import { BirthdayWishesModal } from './components/BirthdayWishesModal';
import { CakeSection } from './components/CakeSection';
import { CatIllustration } from './components/CatSvg';
import { CodePortraitPage } from './components/CodePortraitPage';
import { CuteBuntingGarland, CuteRibbonBow } from './components/CuteDecor';
import { DigitalGiftBox } from './components/DigitalGiftBox';
import { DigitalGuestbook } from './components/DigitalGuestbook';
import { FloatingWishesBackground } from './components/FloatingWishesBackground';
import { FunZone } from './components/FunZone';
import { HindiMusicPlayer } from './components/HindiMusicPlayer';
import { DuaAndPromisePage, FinaleKeepsakePage } from './components/KeepsakeAndReply';
import {
  CatsAndWishJarPage,
  ChatsPage,
  LetterPage,
  MemoriesAndGalleryPage,
} from './components/LetterAndMemories';
import { CountdownLockScreen, GiftIntroOverlay } from './components/Overlays';
import {
  BIRTHDAY_PAGES,
  PageFooterNav,
  PageTopBar,
} from './components/PageJourneyShell';
import {
  BIRTHDAY_NAME,
  BIRTHDAY_TARGET_TIMESTAMP,
  MARQUEE_ITEMS,
} from './data/birthdayData';
import { setCatMood } from './utils/catMood';
import {
  playFireworksFizzleSound,
  playMeowSound,
  playPopSound,
  triggerConfetti,
  triggerFireworksShow,
} from './utils/confetti';
import { hindiJukebox } from './utils/hindiJukebox';

type Stage = 'countdown' | 'gift' | 'main';

const HERO_PHOTO_IMG = '/src/assets/images/memory_lane_cat_1795181209352.jpg';
const PAGE_PROGRESS_KEY = 'hani_page_progress_v2';
const BIRTHDAY_MODE_DURATION_SEC = 20;

interface StoredProgress {
  currentPage: number;
  maxUnlockedPage: number;
}

function loadStoredProgress(): StoredProgress {
  if (typeof window === 'undefined') {
    return { currentPage: 0, maxUnlockedPage: 0 };
  }
  try {
    const raw = localStorage.getItem(PAGE_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredProgress>;
      const maxUnlockedPage =
        typeof parsed.maxUnlockedPage === 'number' &&
        parsed.maxUnlockedPage >= 0 &&
        parsed.maxUnlockedPage < BIRTHDAY_PAGES.length
          ? Math.floor(parsed.maxUnlockedPage)
          : 0;
      let currentPage =
        typeof parsed.currentPage === 'number' &&
        parsed.currentPage >= 0 &&
        parsed.currentPage <= maxUnlockedPage
          ? Math.floor(parsed.currentPage)
          : 0;

      // Respect URL hash if it points to an already-unlocked page
      const hashMatch = window.location.hash.match(/^#page\/([a-z0-9-]+)$/);
      if (hashMatch) {
        const found = BIRTHDAY_PAGES.find((p) => p.slug === hashMatch[1]);
        if (found && found.index <= maxUnlockedPage) {
          currentPage = found.index;
        }
      }
      return { currentPage, maxUnlockedPage };
    }
  } catch {
    // ignore storage errors
  }
  return { currentPage: 0, maxUnlockedPage: 0 };
}

export default function App() {
  const [stage, setStage] = useState<Stage>(() =>
    Date.now() >= BIRTHDAY_TARGET_TIMESTAMP ? 'gift' : 'countdown'
  );
  const [wishesModalOpen, setWishesModalOpen] = useState(false);
  const [controlsMenuOpen, setControlsMenuOpen] = useState(false);
  const controlsMenuRef = useRef<HTMLDivElement | null>(null);

  const initialProgress = useRef<StoredProgress>(loadStoredProgress());
  const [currentPage, setCurrentPage] = useState<number>(initialProgress.current.currentPage);
  const [maxUnlockedPage, setMaxUnlockedPage] = useState<number>(
    initialProgress.current.maxUnlockedPage
  );
  const currentPageRef = useRef<number>(currentPage);
  currentPageRef.current = currentPage;
  const maxUnlockedRef = useRef<number>(maxUnlockedPage);
  maxUnlockedRef.current = maxUnlockedPage;

  // Auto-advance countdown (seconds) after completing an activity for the first time
  const [autoAdvanceSec, setAutoAdvanceSec] = useState<number | null>(null);
  const autoAdvanceTargetRef = useRef<number | null>(null);
  const autoAdvanceIntervalRef = useRef<number | null>(null);

  const [toast, setToast] = useState<{ kind: 'locked' | 'unlocked'; text: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [birthdayModeSecLeft, setBirthdayModeSecLeft] = useState<number>(0);
  const birthdayMode = birthdayModeSecLeft > 0;
  const [musicState, setMusicState] = useState(() => hindiJukebox.getState());
  const [catGuideVisible, setCatGuideVisible] = useState<boolean>(true);
  const [floatingWishesVisible, setFloatingWishesVisible] = useState<boolean>(true);
  const [heroCatSay, setHeroCatSay] = useState<string | null>(null);
  const [heroCatHop, setHeroCatHop] = useState(false);
  const userPausedRef = useRef(false);

  const persistProgress = useCallback((pageIdx: number, unlockedIdx: number) => {
    try {
      localStorage.setItem(
        PAGE_PROGRESS_KEY,
        JSON.stringify({ currentPage: pageIdx, maxUnlockedPage: unlockedIdx })
      );
    } catch {
      // ignore storage errors
    }
  }, []);

  const cancelAutoAdvance = useCallback(() => {
    if (autoAdvanceIntervalRef.current) {
      window.clearInterval(autoAdvanceIntervalRef.current);
      autoAdvanceIntervalRef.current = null;
    }
    autoAdvanceTargetRef.current = null;
    setAutoAdvanceSec(null);
  }, []);

  const showToast = useCallback((kind: 'locked' | 'unlocked', text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ kind, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (autoAdvanceIntervalRef.current) window.clearInterval(autoAdvanceIntervalRef.current);
    };
  }, []);

  // Navigate to a specific page (only if unlocked!)
  const goToPage = useCallback(
    (targetIdx: number, forceUnlock = false) => {
      const clamped = Math.max(0, Math.min(BIRTHDAY_PAGES.length - 1, targetIdx));
      let nextUnlocked = maxUnlockedRef.current;

      if (forceUnlock && clamped > nextUnlocked) {
        nextUnlocked = clamped;
        maxUnlockedRef.current = nextUnlocked;
        setMaxUnlockedPage(nextUnlocked);
      }

      if (clamped > nextUnlocked) {
        const activeDef = BIRTHDAY_PAGES[currentPageRef.current];
        showToast(
          'locked',
          activeDef
            ? `Pehle ye poora karo: ${activeDef.taskHint}`
            : 'Pehle current activity poori karo!'
        );
        return;
      }

      cancelAutoAdvance();
      currentPageRef.current = clamped;
      setCurrentPage(clamped);
      persistProgress(clamped, nextUnlocked);

      const targetDef = BIRTHDAY_PAGES[clamped];
      if (targetDef && typeof window !== 'undefined') {
        const nextHash = `#page/${targetDef.slug}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, '', nextHash);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [cancelAutoAdvance, persistProgress, showToast]
  );

  // Sync browser back/forward navigation with unlocked pages
  useEffect(() => {
    const handleHashChange = () => {
      const match = window.location.hash.match(/^#page\/([a-z0-9-]+)$/);
      if (!match) return;
      const found = BIRTHDAY_PAGES.find((p) => p.slug === match[1]);
      if (!found) return;
      if (found.index <= maxUnlockedRef.current) {
        cancelAutoAdvance();
        currentPageRef.current = found.index;
        setCurrentPage(found.index);
        persistProgress(found.index, maxUnlockedRef.current);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const currentDef = BIRTHDAY_PAGES[currentPageRef.current];
        if (currentDef) {
          window.history.replaceState(null, '', `#page/${currentDef.slug}`);
        }
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [cancelAutoAdvance, persistProgress]);

  // Complete a page activity -> unlock next page + celebrate + optionally auto-open next page!
  const handleCompletePage = useCallback(
    (completedIdx: number, customToast?: string) => {
      const nextIdx = completedIdx + 1;
      if (nextIdx >= BIRTHDAY_PAGES.length) return;

      const isFirstTimeUnlock = nextIdx > maxUnlockedRef.current;
      if (isFirstTimeUnlock) {
        maxUnlockedRef.current = nextIdx;
        setMaxUnlockedPage(nextIdx);
        persistProgress(currentPageRef.current, nextIdx);
      }

      const nextDef = BIRTHDAY_PAGES[nextIdx];
      const activeDef = BIRTHDAY_PAGES[completedIdx];
      const msg = customToast || `Shabash! Agla page khul gaya: ${nextDef.title}!`;

      if (isFirstTimeUnlock) {
        showToast('unlocked', msg);
        playPopSound();
        triggerConfetti(window.innerWidth * 0.35, window.innerHeight * 0.36, 90);
        window.setTimeout(() => {
          triggerConfetti(window.innerWidth * 0.65, window.innerHeight * 0.36, 90);
        }, 200);
        setCatMood('happy', { line: msg, durationMs: 4600 });

        // Smooth automatic transition to next page on action pages (with "Yahan Ruko" option!)
        if (activeDef && activeDef.autoAdvanceMs > 0 && currentPageRef.current === completedIdx) {
          cancelAutoAdvance();
          const totalSec = Math.max(2, Math.round(activeDef.autoAdvanceMs / 1000));
          autoAdvanceTargetRef.current = nextIdx;
          setAutoAdvanceSec(totalSec);

          let remaining = totalSec;
          autoAdvanceIntervalRef.current = window.setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
              const target = autoAdvanceTargetRef.current;
              cancelAutoAdvance();
              if (target !== null && currentPageRef.current === completedIdx) {
                goToPage(target);
              }
            } else {
              setAutoAdvanceSec(remaining);
            }
          }, 1000);
        }
      }
    },
    [cancelAutoAdvance, goToPage, persistProgress, showToast]
  );

  const handleRestartJourney = useCallback(() => {
    cancelAutoAdvance();
    currentPageRef.current = 0;
    maxUnlockedRef.current = 0;
    setCurrentPage(0);
    setMaxUnlockedPage(0);
    persistProgress(0, 0);
    setControlsMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#page/welcome');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('unlocked', 'Safar Page 1 se dobara shuru ho gaya!');
  }, [cancelAutoAdvance, persistProgress, showToast]);

  // Close Quick Controls popover on outside click or Escape
  useEffect(() => {
    if (!controlsMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (controlsMenuRef.current && !controlsMenuRef.current.contains(e.target as Node)) {
        setControlsMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setControlsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [controlsMenuOpen]);

  const launchPartyFireworks = () => {
    playFireworksFizzleSound();
    triggerFireworksShow('grand');
    window.setTimeout(() => {
      triggerConfetti(window.innerWidth * 0.5, window.innerHeight * 0.25, 95);
    }, 2650);
    setCatMood('happy', {
      line: 'Wahh!! Aasman mein asli Party Fireworks Hani ke liye!',
      durationMs: 5200,
    });
  };

  const toggleBirthdayMode = () => {
    if (birthdayMode) {
      setBirthdayModeSecLeft(0);
      showToast('unlocked', 'Birthday Mode band ho gaya — wapas regular theme par!');
      setCatMood('neutral');
      return;
    }

    setBirthdayModeSecLeft(BIRTHDAY_MODE_DURATION_SEC);
    playPopSound();
    triggerConfetti(window.innerWidth * 0.3, window.innerHeight * 0.35, 95);
    window.setTimeout(() => {
      triggerConfetti(window.innerWidth * 0.7, window.innerHeight * 0.32, 95);
    }, 200);
    showToast(
      'unlocked',
      `Gold & Rose Birthday Mode ON (${BIRTHDAY_MODE_DURATION_SEC}s)! Sitaron ki baarish dekho!`
    );
    setCatMood('happy', {
      line: 'Gold & Rose Birthday Mode! Sitaron ki baarish kitni pyari hai!',
      durationMs: 4800,
    });
  };

  // Sync dark & limited-time birthday-mode classes on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('birthday-mode', birthdayMode);
    return () => {
      document.documentElement.classList.remove('birthday-mode');
    };
  }, [birthdayMode]);

  // Countdown timer to automatically restore theme after limited-time Birthday Mode ends
  useEffect(() => {
    if (birthdayModeSecLeft <= 0) return;
    const timer = window.setInterval(() => {
      setBirthdayModeSecLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [birthdayModeSecLeft > 0]);

  // Lock body scroll during countdown / gift overlays or open modals
  useEffect(() => {
    document.body.style.overflow =
      stage === 'main' && !wishesModalOpen ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [stage, wishesModalOpen]);

  // Subscribe to Real Full-Length Behna Hindi Jukebox & auto-play seamlessly
  useEffect(() => {
    const unsub = hindiJukebox.subscribe(setMusicState);

    if (!userPausedRef.current && !hindiJukebox.getState().isPlaying) {
      hindiJukebox.play();
    }

    const startAutoPlay = () => {
      if (userPausedRef.current) {
        window.removeEventListener('click', startAutoPlay);
        window.removeEventListener('pointerdown', startAutoPlay);
        window.removeEventListener('keydown', startAutoPlay);
        return;
      }
      if (!hindiJukebox.getState().isPlaying) {
        hindiJukebox.play();
      }
    };

    window.addEventListener('click', startAutoPlay, { passive: true });
    window.addEventListener('pointerdown', startAutoPlay, { passive: true });
    window.addEventListener('keydown', startAutoPlay, { passive: true });

    return () => {
      unsub();
      window.removeEventListener('click', startAutoPlay);
      window.removeEventListener('pointerdown', startAutoPlay);
      window.removeEventListener('keydown', startAutoPlay);
      hindiJukebox.destroy();
    };
  }, []);

  const handleStartCelebration = () => {
    if (!musicState.isPlaying && !userPausedRef.current) {
      hindiJukebox.play();
    }
    playPopSound();
    triggerConfetti(window.innerWidth / 2, window.innerHeight / 2.6, 120);
    goToPage(1, true);
  };

  const activePageDef = BIRTHDAY_PAGES[currentPage] ?? BIRTHDAY_PAGES[0];

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Confetti, Fireworks, Gold Star Rain, Sparkle Trail & Cat Companion */}
      <Atmosphere
        guideActive={stage === 'main'}
        guideHidden={!catGuideVisible}
        birthdayMode={birthdayMode}
      />

      {/* Subtle Floating Wishes Background (Main Pages) */}
      {stage === 'main' && floatingWishesVisible && (
        <FloatingWishesBackground variant="main" />
      )}

      {/* Floating Birthday Wishes Modal */}
      <BirthdayWishesModal
        open={stage === 'main' && wishesModalOpen}
        onClose={() => setWishesModalOpen(false)}
        onWishSent={(senderName) => {
          showToast('unlocked', `${senderName} ki birthday wish Hani ke Guestbook mein save ho gayi!`);
        }}
      />

      {/* Stage Overlays */}
      {stage === 'countdown' && (
        <CountdownLockScreen
          onUnlock={() => {
            if (!userPausedRef.current && !hindiJukebox.getState().isPlaying) {
              hindiJukebox.play();
            }
            setStage('gift');
          }}
          floatingWishesEnabled={floatingWishesVisible}
          onToggleFloatingWishes={() => setFloatingWishesVisible((v) => !v)}
        />
      )}
      {stage === 'gift' && (
        <GiftIntroOverlay
          onOpened={() => {
            if (!userPausedRef.current && !hindiJukebox.getState().isPlaying) {
              hindiJukebox.play();
            }
            setStage('main');
          }}
        />
      )}

      {/* Clean 3-Zone Editorial Multi-Page Top Bar */}
      {stage === 'main' && (
        <PageTopBar
          currentPage={currentPage}
          maxUnlockedPage={maxUnlockedPage}
          onSelectPage={(idx) => goToPage(idx)}
          onFireworks={launchPartyFireworks}
        />
      )}

      {/* Floating Lock / Unlock Toast */}
      {stage === 'main' && toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in fixed top-20 left-1/2 -translate-x-1/2 z-[140] w-[min(92vw,480px)] pointer-events-none"
        >
          <div
            className="paper-card rounded-full px-4 py-2.5 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold shadow-xl"
            style={{
              background: 'var(--card-strong)',
              borderColor: toast.kind === 'unlocked' ? '#29c7ac' : 'var(--rose)',
              color: 'var(--ink)',
            }}
          >
            {toast.kind === 'unlocked' ? (
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-500" />
            ) : (
              <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--rose)' }} />
            )}
            <span className="truncate">{toast.text}</span>
          </div>
        </div>
      )}

      {/* Clean Compact Bottom-Right Dock: Fireworks + Send Wish + Controls + Music Player */}
      {stage === 'main' && (
        <div
          ref={controlsMenuRef}
          className="fixed right-4 bottom-4 z-[65] flex flex-col items-end gap-2"
        >
          {controlsMenuOpen && (
            <div
              role="menu"
              aria-label="Celebration controls"
              className="animate-pop-in paper-card w-[240px] rounded-2xl p-2 shadow-2xl text-left"
              style={{
                background: 'var(--card-strong)',
                border: '1px solid var(--line)',
              }}
            >
              <div
                className="flex items-center justify-between px-2.5 py-1.5 mb-1"
                style={{ borderBottom: '1px solid var(--line)' }}
              >
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--muted)' }}
                >
                  Quick Controls
                </span>
                <button
                  type="button"
                  onClick={() => setControlsMenuOpen(false)}
                  aria-label="Close controls menu"
                  className="w-6 h-6 rounded-full grid place-items-center bg-transparent border-0 cursor-pointer opacity-70 hover:opacity-100"
                  style={{ color: 'var(--muted)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-0.5 text-xs font-medium">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    toggleBirthdayMode();
                    setControlsMenuOpen(false);
                  }}
                  className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Star
                      className={`w-3.5 h-3.5 ${birthdayMode ? 'fill-current' : ''}`}
                      style={{ color: 'var(--gold)' }}
                    />
                    Birthday Mode
                  </span>
                  <span
                    className="text-[11px] tabular-nums"
                    style={{ color: birthdayMode ? 'var(--rose)' : 'var(--muted)' }}
                  >
                    {birthdayModeSecLeft > 0 ? `${birthdayModeSecLeft}s` : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    launchPartyFireworks();
                    setControlsMenuOpen(false);
                  }}
                  className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="inline-flex items-center gap-2">
                    <PartyPopper className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                    Party Fireworks
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Show
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setFloatingWishesVisible((v) => !v)}
                  className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Wind
                      className="w-3.5 h-3.5"
                      style={{ color: floatingWishesVisible ? 'var(--rose)' : 'var(--muted)' }}
                    />
                    Floating Wishes
                  </span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: floatingWishesVisible ? '#16a085' : 'var(--muted)' }}
                  >
                    {floatingWishesVisible ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setCatGuideVisible((v) => !v)}
                  className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Cat
                      className="w-3.5 h-3.5"
                      style={{ color: catGuideVisible ? 'var(--rose)' : 'var(--muted)' }}
                    />
                    Cat Companion
                  </span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: catGuideVisible ? '#16a085' : 'var(--muted)' }}
                  >
                    {catGuideVisible ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setDarkMode((d) => !d)}
                  className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="inline-flex items-center gap-2">
                    {darkMode ? (
                      <Sun className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                    ) : (
                      <Moon className="w-3.5 h-3.5" />
                    )}
                    Theme
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    {darkMode ? 'Dark' : 'Light'}
                  </span>
                </button>

                {maxUnlockedPage > 0 && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleRestartJourney}
                    className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    style={{ color: 'var(--rose)' }}
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restart Page 1
                    </span>
                    <span className="text-[11px]">Reset</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Minimal Utility Bar Above Music Player */}
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={launchPartyFireworks}
              aria-label="Launch Party Fireworks"
              title="Launch Party Fireworks"
              className="paper-card h-10 w-10 rounded-full grid place-items-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
              style={{ color: 'var(--gold)' }}
            >
              <PartyPopper className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setWishesModalOpen(true)}
              aria-label="Send a Birthday Wish to Hani"
              className="paper-card h-10 rounded-full px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer transition-transform hover:scale-105 active:scale-95 whitespace-nowrap"
              style={{ color: 'var(--rose)' }}
            >
              <MessageSquareHeart className="w-4 h-4" />
              <span>Send Wish</span>
            </button>

            <button
              type="button"
              onClick={() => setControlsMenuOpen((open) => !open)}
              aria-expanded={controlsMenuOpen}
              aria-label="Open celebration controls"
              className="paper-card h-10 rounded-full px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer transition-transform hover:scale-105 active:scale-95 whitespace-nowrap"
              style={
                controlsMenuOpen || birthdayMode
                  ? {
                      background: 'linear-gradient(100deg, var(--rose), var(--vio))',
                      color: '#ffffff',
                      borderColor: 'transparent',
                    }
                  : { color: 'var(--ink)' }
              }
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{birthdayModeSecLeft > 0 ? `${birthdayModeSecLeft}s` : 'Controls'}</span>
            </button>
          </div>

          <HindiMusicPlayer
            musicState={musicState}
            onUserPlay={() => {
              userPausedRef.current = false;
            }}
            onUserPause={() => {
              userPausedRef.current = true;
            }}
          />
        </div>
      )}

      {/* Dedicated Single-Page View Container (One Activity Per Page) */}
      <main id="top" className={stage === 'countdown' ? 'hidden' : 'flex-1 flex flex-col'}>
        <div key={activePageDef.slug} className="animate-page-enter flex-1">
          {/* PAGE 1: WELCOME HERO */}
          {currentPage === 0 && (
            <>
              <section className="relative z-[2] max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:py-16 lg:py-20">
                <div className="absolute top-[24%] left-1/4 w-0 h-0 pointer-events-none" aria-hidden="true">
                  {[0, 1.7, 3.4].map((delay) => (
                    <span
                      key={delay}
                      className="hero-ring absolute w-[240px] h-[240px] -left-[120px] -top-[120px] rounded-full opacity-0"
                      style={{
                        border: '1px solid var(--gold)',
                        animationDelay: `${delay}s`,
                      }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center text-left">
                    <p
                      className="text-xs font-semibold tracking-[0.26em] uppercase inline-flex items-center gap-2"
                      style={{ color: 'var(--gold)' }}
                    >
                      <span>15 December · 12-Page Birthday Journey</span>
                    </p>

                    <h1 className="font-display font-extrabold leading-[1.04] text-[clamp(46px,6.2vw,84px)] mt-4 hero-gradient-text text-balance">
                      Happy Birthday,
                      <em className="block italic font-medium mt-1">{BIRTHDAY_NAME}</em>
                    </h1>

                    <p
                      className="mt-6 max-w-[490px] text-base leading-[1.85]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Aaj ka din sirf tumhara hai, Hani. Meri choti behna, sis from another mother,
                      but always my sister. Har page par ek naya surprise hai — ek poora karo aur
                      agla surprise khud khul jayega!
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleStartCelebration}
                        className="btn-primary rounded-full px-8 py-3.5 text-sm font-semibold tracking-wider inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {maxUnlockedPage > 0 ? 'Continue Journey' : 'Start Birthday Journey'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      {maxUnlockedPage > 1 && (
                        <button
                          type="button"
                          onClick={() => goToPage(maxUnlockedPage)}
                          className="btn-ghost rounded-full px-6 py-3.5 text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
                        >
                          Jump to Page {maxUnlockedPage + 1}
                        </button>
                      )}
                    </div>

                    <div
                      className="mt-10 pt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                      style={{ color: 'var(--muted)', borderTop: '1px solid var(--line)' }}
                    >
                      <span>From your bhai</span>
                      <span aria-hidden="true">·</span>
                      <span>Ek activity khatam, agla page open!</span>
                    </div>
                  </div>

                  {/* Right Framed Editorial Photograph with Cute Ribbon Bow & Interactive Party-Hat Cat */}
                  <div className="lg:col-span-6 flex relative">
                    <div className="photo-frame w-full rounded-[30px] p-3.5 sm:p-4 flex flex-col relative">
                      <div className="pointer-events-none absolute -top-4 left-5 z-10 -rotate-12">
                        <CuteRibbonBow size="md" />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          playMeowSound();
                          triggerConfetti(e.clientX, e.clientY, 55);
                          const lines = [
                            'Meow! Happy Birthday Hani!',
                            'Purr... aaj cake mera bhi hai!',
                            'Meeeow! Sab se best choti behna!',
                            'Meow meow! Agla page kholo jaldi!',
                          ];
                          setHeroCatSay(lines[Math.floor(Math.random() * lines.length)]);
                          setHeroCatHop(true);
                          window.setTimeout(() => setHeroCatHop(false), 380);
                          window.setTimeout(() => setHeroCatSay(null), 2600);
                        }}
                        aria-label="Click birthday cat to hear a playful meow"
                        title="Tap me for a birthday meow!"
                        className={`animate-cat-bob group absolute -top-9 right-5 sm:right-7 z-10 w-16 sm:w-20 bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full transition-transform duration-200 hover:scale-110 active:scale-95 ${
                          heroCatHop ? '-translate-y-3 scale-110' : ''
                        }`}
                      >
                        {heroCatSay && (
                          <span
                            className="animate-pop-in absolute bottom-[calc(100%+6px)] right-0 w-max max-w-[200px] px-3 py-1.5 rounded-xl text-[11px] font-semibold shadow-md pointer-events-none"
                            style={{
                              background: 'var(--card-strong)',
                              color: 'var(--ink)',
                              border: '1px solid var(--line)',
                            }}
                          >
                            {heroCatSay}
                          </span>
                        )}
                        <div className="drop-shadow-[0_12px_16px_rgba(59,31,63,0.22)]">
                          <CatIllustration color="#f4a259" withHat />
                        </div>
                      </button>

                      <div className="relative flex-1 min-h-[300px] sm:min-h-[390px] rounded-[18px] overflow-hidden group">
                        <img
                          src={HERO_PHOTO_IMG}
                          alt="Ginger cat resting beside blush birthday gift boxes and roses in warm window light"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover lg:absolute lg:inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <div
                        className="pt-3.5 px-1 flex items-center justify-between text-xs"
                        style={{ color: 'var(--muted)' }}
                      >
                        <span className="font-display italic text-sm" style={{ color: 'var(--ink)' }}>
                          Meri choti behna — sis from another mother
                        </span>
                        <span className="tabular-nums shrink-0 ml-3" style={{ color: 'var(--gold)' }}>
                          Edition 2026
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* All 10 Activity Pages Preview Roadmap */}
                <div className="mt-12 pt-6" style={{ borderTop: '1px solid var(--line)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <span
                      className="text-xs font-medium tracking-[0.18em] uppercase"
                      style={{ color: 'var(--muted)' }}
                    >
                      Aage Kya Surprises Hain
                    </span>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                      {maxUnlockedPage} of {BIRTHDAY_PAGES.length - 1} surprise pages unlocked
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-4 gap-x-5">
                    {BIRTHDAY_PAGES.slice(1).map((pg) => {
                      const isUnlocked = pg.index <= maxUnlockedPage;
                      const isDone = pg.index < maxUnlockedPage;
                      return (
                        <button
                          key={pg.slug}
                          type="button"
                          onClick={() => goToPage(pg.index)}
                          className={`group text-left bg-transparent border-0 p-0 cursor-pointer transition-opacity ${
                            isUnlocked ? 'opacity-100' : 'opacity-50 hover:opacity-75'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums">
                            <span style={{ color: isDone ? '#16a085' : isUnlocked ? 'var(--rose)' : 'var(--muted)' }}>
                              {pg.index < 10 ? `0${pg.index}` : pg.index}
                            </span>
                            <span aria-hidden="true" style={{ color: 'var(--line)' }}>
                              /
                            </span>
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <Check className="w-3 h-3" /> Done
                              </span>
                            ) : isUnlocked ? (
                              <span style={{ color: 'var(--gold)' }}>Open</span>
                            ) : (
                              <span className="inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}>
                                <Lock className="w-2.5 h-2.5" /> Locked
                              </span>
                            )}
                          </div>
                          <div
                            className="mt-1 font-display text-sm sm:text-base font-semibold group-hover:underline underline-offset-4 truncate"
                            style={{ color: isUnlocked ? 'var(--ink)' : 'var(--muted)' }}
                          >
                            {pg.shortLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-10 flex justify-center">
                  <CuteBuntingGarland />
                </div>
              </section>

              {/* Festive Pastel Marquee Ribbon */}
              <div
                className="relative z-[2] overflow-hidden whitespace-nowrap py-4 backdrop-blur-md mb-6"
                style={{
                  background: 'var(--card)',
                  borderTop: '1.5px solid var(--line)',
                  borderBottom: '1.5px solid var(--line)',
                }}
              >
                <div className="inline-block animate-marquee">
                  {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                    (phrase, idx) => (
                      <span
                        key={`${phrase}-${idx}`}
                        className="font-display italic font-semibold text-xl sm:text-[24px] mx-6"
                        style={{ color: idx % 2 === 1 ? 'var(--rose)' : 'var(--ink)' }}
                      >
                        {phrase}
                        <span
                          className="not-italic ml-12"
                          style={{ color: idx % 2 === 0 ? 'var(--rose)' : 'var(--gold)' }}
                        >
                          {idx % 2 === 0 ? '♥' : '✦'}
                        </span>
                      </span>
                    )
                  )}
                </div>
              </div>
            </>
          )}

          {/* PAGE 2: 3D BIRTHDAY CAKE */}
          {currentPage === 1 && (
            <CakeSection
              isStepCompleted={maxUnlockedPage >= 2}
              onComplete={() =>
                handleCompletePage(1, 'Happy Birthday Hani! Fireworks ke baad tumhara Code Portrait khul raha hai!')
              }
            />
          )}

          {/* PAGE 3: HANI IN LIVING CODE (ASCII / CODE PORTRAIT) */}
          {currentPage === 2 && (
            <CodePortraitPage
              onComplete={() =>
                handleCompletePage(2, 'Code Portrait ready! Ab Dil Se Letter page khul gaya!')
              }
            />
          )}

          {/* PAGE 4: DIL SE LETTER */}
          {currentPage === 3 && (
            <LetterPage
              onComplete={() =>
                handleCompletePage(3, 'Letter parh liya! Ab Memory Lane & Photos khul gaya!')
              }
            />
          )}

          {/* PAGE 5: MEMORY LANE & POLAROIDS */}
          {currentPage === 4 && (
            <MemoriesAndGalleryPage
              onComplete={() =>
                handleCompletePage(4, 'Pyari yaadein! Ab agla page Hamari Chats khul gaya!')
              }
            />
          )}

          {/* PAGE 6: HAMARI CHATS */}
          {currentPage === 5 && (
            <ChatsPage
              onComplete={() =>
                handleCompletePage(5, 'Midnight chat complete! Ab Cat Corner & Wish Jar khul raha hai!')
              }
            />
          )}

          {/* PAGE 7: CAT CORNER & WISH JAR */}
          {currentPage === 6 && (
            <CatsAndWishJarPage
              onComplete={() =>
                handleCompletePage(6, 'Wish mil gayi! Ab Fun Zone khul raha hai!')
              }
            />
          )}

          {/* PAGE 8: FUN ZONE */}
          {currentPage === 7 && (
            <FunZone
              isNextUnlocked={maxUnlockedPage >= 8}
              onActivityComplete={(activityName) =>
                handleCompletePage(7, `${activityName} Complete! Ab Digital Gift Box khul gaya!`)
              }
            />
          )}

          {/* PAGE 9: DIGITAL GIFT BOX */}
          {currentPage === 8 && (
            <DigitalGiftBox
              isNextUnlocked={maxUnlockedPage >= 9}
              onGiftOpened={() =>
                handleCompletePage(8, 'Gift Unwrapped! Ab Digital Guestbook khul raha hai!')
              }
            />
          )}

          {/* PAGE 10: DIGITAL GUESTBOOK */}
          {currentPage === 9 && (
            <DigitalGuestbook
              isNextUnlocked={maxUnlockedPage >= 10}
              onWishPosted={() =>
                handleCompletePage(9, 'Wish save ho gayi! Ab Meri Dua & Pinky Promise khul raha hai!')
              }
            />
          )}

          {/* PAGE 11: MERI DUA & PINKY PROMISE */}
          {currentPage === 10 && (
            <DuaAndPromisePage
              onComplete={() =>
                handleCompletePage(10, 'Pinky Promise Pakki! Ab Final Keepsake & Celebration khul raha hai!')
              }
            />
          )}

          {/* PAGE 12: TIME CAPSULE, SIGNED KEEPSAKE CARD, REPLY & FINALE */}
          {currentPage === 11 && (
            <FinaleKeepsakePage
              onShowCountdown={() => setStage('countdown')}
              onRestartJourney={handleRestartJourney}
            />
          )}
        </div>

        {/* Multi-Page Bottom Navigation & Auto-Open Next Bar */}
        {currentPage > 0 && (
          <PageFooterNav
            currentPage={currentPage}
            maxUnlockedPage={maxUnlockedPage}
            autoAdvanceSec={autoAdvanceSec}
            onCancelAutoAdvance={cancelAutoAdvance}
            onPrev={() => goToPage(currentPage - 1)}
            onNext={() => goToPage(currentPage + 1)}
          />
        )}
      </main>
    </div>
  );
}
