import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AVATAR_GRADIENTS,
  GUESTBOOK_UPDATED_EVENT,
  loadGuestbookEntries,
  STARTER_ENTRIES,
} from '../utils/guestbookStore';

interface FloatingWishItem {
  id: string;
  author: string;
  relation?: string;
  message: string;
  accent: string;
  createdAt: number;
}

interface FreshBurstParticle {
  burstKey: string;
  wish: FloatingWishItem;
  side: 'left' | 'right';
  durationSec: number;
}

type CSSVarsStyle = React.CSSProperties & Record<`--${string}`, string>;

interface EdgeLane {
  side: 'left' | 'right';
  offsetPx: number;
  durationSec: number;
  delaySec: number;
  swaySec: number;
  opacityPeak: number;
}

// Strict outer-margin lanes only (never crosses the center content column).
// Widely staggered delays ensure at most 2–3 calm whispers appear on screen at once.
const EDGE_LANES: EdgeLane[] = [
  { side: 'left', offsetPx: 16, durationSec: 38, delaySec: -4, swaySec: 11, opacityPeak: 0.42 },
  { side: 'right', offsetPx: 16, durationSec: 42, delaySec: -16, swaySec: 12.5, opacityPeak: 0.4 },
  { side: 'left', offsetPx: 22, durationSec: 44, delaySec: -28, swaySec: 11.8, opacityPeak: 0.36 },
  { side: 'right', offsetPx: 22, durationSec: 40, delaySec: -36, swaySec: 13, opacityPeak: 0.38 },
];

const FALLBACK_AMBIENT_WISHES: FloatingWishItem[] = [
  {
    id: 'ambient-1',
    author: 'Birthday Squad',
    message: 'Happy Birthday Hani! May your year shine with warmth and smiles.',
    accent: AVATAR_GRADIENTS[1],
    createdAt: 1,
  },
  {
    id: 'ambient-2',
    author: 'Warm Dua',
    message: 'Allah tumhari zindagi khushiyon aur sukoon se bhar de, Hani.',
    accent: AVATAR_GRADIENTS[3],
    createdAt: 2,
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function truncateWish(text: string, maxLen = 68): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

interface FloatingWishesBackgroundProps {
  enabled?: boolean;
  variant?: 'countdown' | 'main';
}

export const FloatingWishesBackground: React.FC<FloatingWishesBackgroundProps> = ({
  enabled = true,
  variant = 'main',
}) => {
  const [localWishes, setLocalWishes] = useState<FloatingWishItem[]>(() =>
    loadGuestbookEntries().map((entry) => ({
      id: entry.id,
      author: entry.author,
      relation: entry.relation,
      message: entry.message,
      accent: entry.accent,
      createdAt: entry.createdAt,
    }))
  );
  const [freshBursts, setFreshBursts] = useState<FreshBurstParticle[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  const seenLocalIdsRef = useRef<Set<string>>(
    new Set(loadGuestbookEntries().map((e) => e.id))
  );
  const burstTimersRef = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const spawnFreshParticle = (wish: FloatingWishItem) => {
    const burstKey = `burst-${wish.id}-${Date.now()}`;
    const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    const durationSec = 20;

    setFreshBursts((prev) => [
      ...prev.slice(-2),
      { burstKey, wish, side, durationSec },
    ]);

    const timer = window.setTimeout(() => {
      setFreshBursts((prev) => prev.filter((item) => item.burstKey !== burstKey));
    }, durationSec * 1000 + 300);
    burstTimersRef.current.push(timer);
  };

  useEffect(() => {
    return () => {
      for (const t of burstTimersRef.current) {
        window.clearTimeout(t);
      }
      burstTimersRef.current = [];
    };
  }, []);

  // Listen to local guestbook wishes (e.g. BirthdayWishesModal, HomePreWishesPanel & DigitalGuestbook)
  useEffect(() => {
    const syncLocal = () => {
      const entries = loadGuestbookEntries();
      const mapped: FloatingWishItem[] = entries.map((entry) => ({
        id: entry.id,
        author: entry.author,
        relation: entry.relation,
        message: entry.message,
        accent: entry.accent,
        createdAt: entry.createdAt,
      }));

      for (const item of mapped) {
        if (!seenLocalIdsRef.current.has(item.id)) {
          seenLocalIdsRef.current.add(item.id);
          if (!item.id.startsWith('starter-')) {
            spawnFreshParticle(item);
          }
        }
      }
      setLocalWishes(mapped);
    };

    window.addEventListener(GUESTBOOK_UPDATED_EVENT, syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      window.removeEventListener(GUESTBOOK_UPDATED_EVENT, syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  // Deduplicated unique wishes (no repeating duplicates across lanes)
  const feedPool = useMemo(() => {
    const seen = new Set<string>();
    const merged: FloatingWishItem[] = [];

    for (const item of localWishes) {
      const cleanMsg = item.message.trim();
      if (!cleanMsg) continue;
      const key = `${item.author.trim().toLowerCase()}::${cleanMsg.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }

    if (merged.length < 4) {
      const starters: FloatingWishItem[] = [
        ...STARTER_ENTRIES.map((s) => ({
          id: s.id,
          author: s.author,
          relation: s.relation,
          message: s.message,
          accent: s.accent,
          createdAt: s.createdAt,
        })),
        ...FALLBACK_AMBIENT_WISHES,
      ];
      for (const item of starters) {
        const key = `${item.author.trim().toLowerCase()}::${item.message.trim().toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
        if (merged.length >= 4) break;
      }
    }

    return merged.slice(0, EDGE_LANES.length);
  }, [localWishes]);

  if (!enabled || feedPool.length === 0) return null;

  const opacityScale = variant === 'countdown' ? 0.65 : 1;

  if (reducedMotion) {
    const staticItems = feedPool.slice(0, 2);
    return (
      <div
        className="fixed inset-0 z-[1] pointer-events-none select-none overflow-hidden hidden xl:block"
        aria-hidden="true"
      >
        {staticItems.map((wish, idx) => (
          <div
            key={wish.id}
            className="absolute w-[184px] rounded-2xl px-3 py-2"
            style={{
              top: idx === 0 ? '24%' : '62%',
              ...(idx === 0 ? { left: '16px' } : { right: '16px' }),
              opacity: Number((0.36 * opacityScale).toFixed(2)),
              background: 'color-mix(in srgb, var(--card) 55%, transparent)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-4 h-4 rounded-full grid place-items-center text-[8px] font-semibold text-white shrink-0"
                style={{ background: wish.accent }}
              >
                {getInitials(wish.author)}
              </span>
              <span className="text-[10px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
                {wish.author}
              </span>
            </div>
            <p
              className="mt-1 font-display italic text-[11px] leading-snug line-clamp-2"
              style={{ color: 'var(--muted)' }}
            >
              “{truncateWish(wish.message, 60)}”
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[1] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle outer-edge ambient wish whispers (only on xl+ wide margins so center content stays 100% clean) */}
      <div className="hidden xl:block">
        {feedPool.map((wish, idx) => {
          const lane = EDGE_LANES[idx];
          if (!lane) return null;
          const particleOpacity = Number((lane.opacityPeak * opacityScale).toFixed(2));
          const posStyle =
            lane.side === 'left'
              ? { left: `${lane.offsetPx}px` }
              : { right: `${lane.offsetPx}px` };

          return (
            <div
              key={`edge-lane-${idx}-${wish.id}`}
              className="wish-particle-rise absolute top-0 will-change-transform"
              style={{
                ...posStyle,
                animationDuration: `${lane.durationSec}s`,
                animationDelay: `${lane.delaySec}s`,
                '--drift-x': '0px',
                '--p-scale': '0.96',
                '--p-opacity': `${particleOpacity}`,
              } as CSSVarsStyle}
            >
              <div
                className="wish-particle-sway w-[186px] rounded-2xl px-3 py-2"
                style={{
                  animationDuration: `${lane.swaySec}s`,
                  background: 'color-mix(in srgb, var(--card) 58%, transparent)',
                  border: '1px solid var(--line)',
                }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full grid place-items-center text-[8px] font-semibold text-white shrink-0 opacity-85"
                    style={{ background: wish.accent }}
                  >
                    {getInitials(wish.author)}
                  </span>
                  <span className="text-[10.5px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
                    {wish.author}
                  </span>
                </div>

                <p
                  className="mt-1 font-display italic text-[11.5px] leading-snug line-clamp-2"
                  style={{ color: 'var(--muted)' }}
                >
                  “{truncateWish(wish.message)}”
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gentle live arrival whisper when a brand-new wish is posted */}
      {freshBursts.map((burst) => (
        <div
          key={burst.burstKey}
          className="wish-particle-fresh absolute top-0 will-change-transform"
          style={{
            ...(burst.side === 'left' ? { left: '16px' } : { right: '16px' }),
            animationDuration: `${burst.durationSec}s`,
            '--drift-x': '0px',
            '--p-scale': '1',
            '--p-opacity': '0.86',
          } as CSSVarsStyle}
        >
          <div
            className="wish-particle-sway w-[210px] rounded-2xl px-3.5 py-2.5 backdrop-blur-sm"
            style={{
              background: 'color-mix(in srgb, var(--card-strong) 84%, transparent)',
              border: '1px solid color-mix(in srgb, var(--gold) 50%, var(--line))',
              boxShadow: '0 10px 26px color-mix(in srgb, var(--rose) 14%, transparent)',
            }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-5 h-5 rounded-full grid place-items-center text-[9px] font-semibold text-white shrink-0"
                style={{ background: burst.wish.accent }}
              >
                {getInitials(burst.wish.author)}
              </span>
              <span className="text-[11px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
                {burst.wish.author}
              </span>
              <span className="text-[10px] font-medium shrink-0 ml-auto" style={{ color: 'var(--gold)' }}>
                New
              </span>
            </div>

            <p
              className="mt-1 font-display italic text-[12px] leading-snug line-clamp-2"
              style={{ color: 'var(--ink)' }}
            >
              “{truncateWish(burst.wish.message, 82)}”
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
