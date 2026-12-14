import React, { useState } from 'react';
import { Heart, Sparkles, TreePine } from 'lucide-react';
import { setCatMood } from '../utils/catMood';
import { playPopSound, triggerConfetti } from '../utils/confetti';

const WISH_TREE_STORAGE_KEY = 'hani_wish_tree_v1';

interface TreeAnchor {
  xPct: number;
  yPct: number;
  stringLen: number;
  swaySec: number;
  delaySec: number;
}

const BRANCH_ANCHORS: TreeAnchor[] = [
  { xPct: 24, yPct: 37, stringLen: 22, swaySec: 3.4, delaySec: 0.0 },
  { xPct: 38, yPct: 26, stringLen: 26, swaySec: 3.9, delaySec: 0.45 },
  { xPct: 52, yPct: 21, stringLen: 20, swaySec: 3.2, delaySec: 0.9 },
  { xPct: 67, yPct: 27, stringLen: 25, swaySec: 4.1, delaySec: 0.25 },
  { xPct: 78, yPct: 39, stringLen: 22, swaySec: 3.6, delaySec: 1.1 },
  { xPct: 31, yPct: 48, stringLen: 24, swaySec: 3.8, delaySec: 0.7 },
  { xPct: 45, yPct: 40, stringLen: 26, swaySec: 3.3, delaySec: 1.3 },
  { xPct: 60, yPct: 42, stringLen: 22, swaySec: 4.0, delaySec: 0.5 },
  { xPct: 72, yPct: 51, stringLen: 24, swaySec: 3.5, delaySec: 0.85 },
  { xPct: 21, yPct: 52, stringLen: 20, swaySec: 3.7, delaySec: 1.5 },
  { xPct: 50, yPct: 54, stringLen: 18, swaySec: 3.2, delaySec: 0.2 },
  { xPct: 63, yPct: 21, stringLen: 18, swaySec: 3.8, delaySec: 1.2 },
];

const LEAF_COLORS = [
  { id: 'rose', label: 'Rose Blossom', fill: '#ff6b9d', stroke: '#d93870' },
  { id: 'gold', label: 'Warm Gold', fill: '#f4b942', stroke: '#c28828' },
  { id: 'mint', label: 'Spring Mint', fill: '#38c29d', stroke: '#1c8c6e' },
  { id: 'violet', label: 'Dream Lavender', fill: '#9f82ff', stroke: '#6c4ee6' },
  { id: 'coral', label: 'Sunset Coral', fill: '#ff8a65', stroke: '#d85c38' },
];

const LEAF_SURPRISES: { kind: 'Encouraging Note' | 'Fun Fact'; text: string }[] = [
  {
    kind: 'Encouraging Note',
    text: 'Hani, tumhari muskurahat poore ghar ki roshni hai — hamesha aise hi chamakti rehna!',
  },
  {
    kind: 'Fun Fact',
    text: 'Fun Fact: Cats spend nearly 70% of their lives sleeping — bilkul tumhari tarah jab weekend pe alarm snooze hota hai!',
  },
  {
    kind: 'Encouraging Note',
    text: 'Chahe jitni bhi mushkil aaye, yaad rakhna tumhara bhai hamesha tumhari team mein hai.',
  },
  {
    kind: 'Fun Fact',
    text: 'Fun Fact: December-born log sab se zyada loyal, creative aur dil ke saaf hote hain — 100% scientifically proven (bhai research)!',
  },
  {
    kind: 'Encouraging Note',
    text: 'Apne sapno se kabhi mat darna, jani — jo tum soch sakti ho, wo tum haasil bhi kar sakti ho!',
  },
  {
    kind: 'Fun Fact',
    text: 'Fun Fact: Ek cup garma-garam chai aur 10 minute ki hasi insaan ka mood turant 200% better kar deti hai.',
  },
  {
    kind: 'Encouraging Note',
    text: 'Tum sirf ek choti behna nahi ho, tum meri sab se badi dua aur sab se pyari bestie ho.',
  },
  {
    kind: 'Fun Fact',
    text: 'Fun Fact: Cats sirf insaanon se baat karne ke liye "meow" karti hain — aapas mein nahi! Matlab Milo aur Luna sirf tumhare liye bolte hain.',
  },
  {
    kind: 'Encouraging Note',
    text: 'Aane wala saal tumhare liye sukoon, kamyabi aur beshumaar khushiyan le kar aaye. Ameen!',
  },
  {
    kind: 'Fun Fact',
    text: 'Fun Fact: Wish trees duniya bhar mein sadiyon se hote hain — maana jata hai hawa mein jhoolti hui wish jaldi poori hoti hai!',
  },
];

interface WishLeaf {
  id: string;
  wish: string;
  author: string;
  colorId: string;
  anchorIndex: number;
  surpriseIndex: number;
  isUserAdded?: boolean;
}

const STARTER_LEAVES: WishLeaf[] = [
  {
    id: 'starter-bhai',
    wish: 'Hani hamesha khush, sehatmand aur kamyab rahe — Ameen!',
    author: 'Bhai',
    colorId: 'rose',
    anchorIndex: 1,
    surpriseIndex: 0,
  },
  {
    id: 'starter-milo',
    wish: 'Roz cake, chai aur dher saare cuddles milte rahein!',
    author: 'Milo the Cat',
    colorId: 'gold',
    anchorIndex: 3,
    surpriseIndex: 1,
  },
  {
    id: 'starter-luna',
    wish: 'Agla saal tumhare har sapne ko sach kar de, Hani!',
    author: 'Luna',
    colorId: 'mint',
    anchorIndex: 6,
    surpriseIndex: 4,
  },
];

interface WishTreeSectionProps {
  onProgressChange?: (progress: { hung: boolean; tapped: boolean }) => void;
}

export const WishTreeSection: React.FC<WishTreeSectionProps> = ({ onProgressChange }) => {
  const [leaves, setLeaves] = useState<WishLeaf[]>(() => {
    try {
      const raw = localStorage.getItem(WISH_TREE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WishLeaf[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to starter leaves
    }
    return STARTER_LEAVES;
  });

  const [wishInput, setWishInput] = useState('');
  const [selectedColorId, setSelectedColorId] = useState<string>(LEAF_COLORS[0].id);
  const [activeLeafId, setActiveLeafId] = useState<string | null>(STARTER_LEAVES[0].id);
  const [surpriseOverrideIdx, setSurpriseOverrideIdx] = useState<number | null>(null);
  const [hungByUser, setHungByUser] = useState<boolean>(() =>
    leaves.some((l) => l.isUserAdded)
  );
  const [tappedAnyLeaf, setTappedAnyLeaf] = useState<boolean>(false);
  const [treeNotice, setTreeNotice] = useState<string>('');

  const persistLeaves = (next: WishLeaf[]) => {
    try {
      localStorage.setItem(WISH_TREE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleHangLeaf = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishInput.trim();
    if (!trimmed) {
      setTreeNotice('Pehle apni ek pyari si wish likho, phir leaf latkao!');
      return;
    }

    const usedAnchors = new Set(leaves.map((l) => l.anchorIndex));
    let nextAnchor = BRANCH_ANCHORS.findIndex((_, idx) => !usedAnchors.has(idx));
    if (nextAnchor === -1) {
      nextAnchor = leaves.length % BRANCH_ANCHORS.length;
    }

    const newLeaf: WishLeaf = {
      id: `hani-${Date.now()}`,
      wish: trimmed,
      author: 'Hani',
      colorId: selectedColorId,
      anchorIndex: nextAnchor,
      surpriseIndex: Math.floor(Math.random() * LEAF_SURPRISES.length),
      isUserAdded: true,
    };

    const nextLeaves =
      leaves.length >= BRANCH_ANCHORS.length
        ? [...leaves.slice(0, 3), ...leaves.slice(4), newLeaf]
        : [...leaves, newLeaf];

    setLeaves(nextLeaves);
    persistLeaves(nextLeaves);
    setWishInput('');
    setTreeNotice('');
    setActiveLeafId(newLeaf.id);
    setSurpriseOverrideIdx(null);

    const nextHung = true;
    setHungByUser(nextHung);
    onProgressChange?.({ hung: nextHung, tapped: tappedAnyLeaf });

    playPopSound();
    triggerConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 75);
    setCatMood('happy', {
      line: 'Kitna pyara heart leaf latkaya hai! Ab kisi leaf pe tap karo!',
      durationMs: 4500,
    });
  };

  const handleTapLeaf = (leaf: WishLeaf, e: React.MouseEvent<HTMLButtonElement>) => {
    setActiveLeafId(leaf.id);
    setSurpriseOverrideIdx(null);
    playPopSound();
    triggerConfetti(e.clientX, e.clientY, 26);

    const nextTapped = true;
    setTappedAnyLeaf(nextTapped);
    onProgressChange?.({ hung: hungByUser, tapped: nextTapped });

    const surprise = LEAF_SURPRISES[leaf.surpriseIndex % LEAF_SURPRISES.length];
    setCatMood(surprise.kind === 'Fun Fact' ? 'curious' : 'happy', {
      line:
        surprise.kind === 'Fun Fact'
          ? 'Ooh! Ek mazedaar fun fact mila!'
          : 'Kitna pyara message chhupa tha is leaf mein!',
      durationMs: 4000,
    });
  };

  const activeLeaf = leaves.find((l) => l.id === activeLeafId) ?? leaves[0];
  const activeSurprise =
    LEAF_SURPRISES[
      (surpriseOverrideIdx ?? activeLeaf.surpriseIndex) % LEAF_SURPRISES.length
    ];

  return (
    <div
      id="wish-tree"
      className="mt-16 pt-16"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Hanging heart wishes
      </p>
      <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-1 heading-accent-center text-balance">
        Interactive Birthday Wish Tree
      </h3>
      <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
        Apni birthday wish ek heart-shaped leaf mein likh kar tree pe latkao — aur kisi bhi
        jhoolte hue leaf pe tap karke surprise message ya fun fact dekho!
      </p>

      <div className="photo-frame max-w-[760px] mx-auto mt-8 rounded-3xl p-3 sm:p-5">
        {/* Interactive Illustrated Tree Canvas */}
        <div
          className="relative h-[380px] sm:h-[430px] w-full rounded-2xl overflow-hidden select-none"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--bg2) 85%, #ffe6f0) 0%, color-mix(in srgb, var(--bg) 92%, #fff8eb) 72%, rgba(82, 183, 136, 0.22) 100%)',
          }}
        >
          {/* Soft Sunlit / Golden Halo Behind Tree Crown */}
          <div
            className="pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] rounded-full blur-3xl opacity-45"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 214, 112, 0.65), rgba(255, 138, 178, 0.3), transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Handcrafted Whimsical Wish Tree SVG */}
          <svg
            viewBox="0 0 700 420"
            preserveAspectRatio="xMidYMax meet"
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            {/* Soft Rolling Meadow Hills */}
            <path
              d="M0 420 L0 368 Q175 330 350 362 T700 354 L700 420 Z"
              fill="#74c69d"
              opacity="0.34"
            />
            <path
              d="M0 420 L0 384 Q220 352 440 380 T700 374 L700 420 Z"
              fill="#52b788"
              opacity="0.45"
            />

            {/* Canopy Soft Blossom Clouds */}
            <g opacity="0.9">
              <circle cx="205" cy="175" r="78" fill="#ffb8d0" opacity="0.42" />
              <circle cx="495" cy="172" r="82" fill="#ffc4d6" opacity="0.4" />
              <circle cx="285" cy="118" r="92" fill="#95d5b2" opacity="0.52" />
              <circle cx="420" cy="116" r="95" fill="#74c69d" opacity="0.52" />
              <circle cx="350" cy="96" r="88" fill="#b7e4c7" opacity="0.58" />
              <circle cx="235" cy="158" r="68" fill="#74c69d" opacity="0.48" />
              <circle cx="468" cy="160" r="70" fill="#95d5b2" opacity="0.48" />
              <circle cx="350" cy="162" r="84" fill="#95d5b2" opacity="0.45" />
            </g>

            {/* Warm Sculpted Tree Trunk & Spreading Branches */}
            <path
              d="M324 388 Q334 310 330 236 Q326 196 290 162 Q245 128 178 148 Q242 152 280 182 Q312 206 316 244 L318 244 Q256 218 192 222 Q256 232 316 266 Q320 326 302 388 Z"
              fill="#7c4f38"
            />
            <path
              d="M376 388 Q366 310 370 236 Q374 196 410 162 Q455 128 522 148 Q458 152 420 182 Q388 206 384 244 L382 244 Q444 218 508 222 Q444 232 384 266 Q380 326 398 388 Z"
              fill="#6b402c"
            />
            <path
              d="M332 238 Q346 172 350 105 Q354 172 368 238 Z"
              fill="#744732"
            />
            {/* Secondary upper twigs */}
            <path
              d="M348 164 Q306 122 252 104"
              stroke="#744732"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M352 162 Q396 118 450 104"
              stroke="#6b402c"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />

            {/* Tiny Decorative Fairy Lights on Canopy */}
            {[
              [230, 126],
              [312, 82],
              [394, 88],
              [472, 130],
              [274, 178],
              [430, 176],
              [352, 138],
            ].map(([fx, fy], idx) => (
              <circle
                key={idx}
                cx={fx}
                cy={fy}
                r="4"
                fill="#ffe599"
                opacity="0.88"
              />
            ))}
          </svg>

          {/* Dangling & Swaying Interactive Heart-Shaped Wish Leaves */}
          {leaves.map((leaf) => {
            const anchor = BRANCH_ANCHORS[leaf.anchorIndex % BRANCH_ANCHORS.length];
            const palette =
              LEAF_COLORS.find((c) => c.id === leaf.colorId) ?? LEAF_COLORS[0];
            const isSelected = activeLeaf?.id === leaf.id;

            return (
              <div
                key={leaf.id}
                className="absolute -translate-x-1/2"
                style={{
                  left: `${anchor.xPct}%`,
                  top: `${anchor.yPct}%`,
                  zIndex: isSelected ? 20 : 10,
                }}
              >
                <div
                  className="animate-leaf-sway flex flex-col items-center"
                  style={{
                    animationDuration: `${anchor.swaySec}s`,
                    animationDelay: `${anchor.delaySec}s`,
                  }}
                >
                  {/* Delicate Golden Hanging Thread */}
                  <span
                    className="block w-[1.5px] rounded-full opacity-75"
                    style={{
                      height: `${anchor.stringLen}px`,
                      background: 'linear-gradient(180deg, rgba(194,136,40,0.45), #e9c46a)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Clickable Heart-Shaped Leaf */}
                  <button
                    type="button"
                    onClick={(e) => handleTapLeaf(leaf, e)}
                    aria-label={`Open wish leaf by ${leaf.author}: ${leaf.wish}`}
                    title={`${leaf.author}: ${leaf.wish}`}
                    className={`group relative -mt-1 p-1 bg-transparent border-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full transition-transform duration-200 ${
                      isSelected ? 'scale-120' : 'hover:scale-115 active:scale-95'
                    }`}
                  >
                    {isSelected && (
                      <span
                        className="pointer-events-none absolute inset-0 rounded-full blur-md opacity-70"
                        style={{ background: palette.fill }}
                        aria-hidden="true"
                      />
                    )}
                    <svg
                      viewBox="0 0 48 48"
                      className="relative w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_6px_10px_rgba(59,31,63,0.22)]"
                    >
                      {/* Heart Leaf Body */}
                      <path
                        d="M24 42 C24 42 7 31.2 7 18.2 C7 11.8 11.8 7.5 17.3 7.5 C20.8 7.5 23.1 9.6 24 11.6 C24.9 9.6 27.2 7.5 30.7 7.5 C36.2 7.5 41 11.8 41 18.2 C41 31.2 24 42 24 42 Z"
                        fill={palette.fill}
                        stroke={isSelected ? '#fff3c4' : palette.stroke}
                        strokeWidth={isSelected ? '2.8' : '1.6'}
                      />
                      {/* Delicate Leaf Midrib Vein */}
                      <path
                        d="M24 13 L24 36 M24 22 L17 17 M24 27 L31 22"
                        stroke="rgba(255, 255, 255, 0.42)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        fill="none"
                      />
                      {/* Glossy Sunlit Highlight */}
                      <ellipse
                        cx="15.5"
                        cy="15"
                        rx="3"
                        ry="4.2"
                        transform="rotate(-22 15.5 15)"
                        fill="rgba(255, 255, 255, 0.45)"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}

          {/* Subtle Bottom Hint inside Stage */}
          <div className="pointer-events-none absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px] font-medium tabular-nums">
            <span style={{ color: 'var(--ink)' }}>
              {leaves.length} heart {leaves.length === 1 ? 'leaf' : 'leaves'} swaying
            </span>
            <span style={{ color: 'var(--muted)' }}>Tap any leaf for a surprise</span>
          </div>
        </div>

        {/* Active Leaf Wish + Surprise Encouraging Message / Fun Fact Card */}
        {activeLeaf && (
          <div
            key={`${activeLeaf.id}-${surpriseOverrideIdx ?? 'base'}`}
            className="animate-pop-in mt-4 rounded-2xl p-5 sm:p-6 text-left"
            style={{
              background: 'var(--card-strong)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold" style={{ color: 'var(--rose)' }}>
                Wish by {activeLeaf.author}
              </span>
              <span className="font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--gold)' }}>
                {activeSurprise.kind}
              </span>
            </div>

            <p className="font-display italic text-lg sm:text-xl mt-2 leading-snug" style={{ color: 'var(--ink)' }}>
              &ldquo;{activeLeaf.wish}&rdquo;
            </p>

            <div
              className="mt-3.5 pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderTop: '1px solid var(--line)' }}
            >
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {activeSurprise.text}
              </p>
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setSurpriseOverrideIdx((prev) => {
                    const current = prev ?? activeLeaf.surpriseIndex;
                    return (current + 1) % LEAF_SURPRISES.length;
                  });
                }}
                className="btn-ghost rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                Next Surprise
              </button>
            </div>
          </div>
        )}

        {/* Hang Your Own Heart-Shaped Wish Leaf Form */}
        <form onSubmit={handleHangLeaf} className="mt-4 pt-4 text-left" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <label
              htmlFor="wish-tree-input"
              className="text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              style={{ color: 'var(--ink)' }}
            >
              <TreePine className="w-4 h-4" style={{ color: '#29c7ac' }} />
              Apni Birthday Wish Tree Pe Latkao:
            </label>

            {/* Leaf Color Selector */}
            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Choose heart leaf color">
              {LEAF_COLORS.map((swatch) => {
                const active = selectedColorId === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={swatch.label}
                    title={swatch.label}
                    onClick={() => setSelectedColorId(swatch.id)}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                      active ? 'scale-115 ring-2 ring-offset-2 ring-pink-500' : 'hover:scale-105'
                    }`}
                    style={{
                      background: swatch.fill,
                      border: '2px solid #ffffff',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="wish-tree-input"
              type="text"
              maxLength={120}
              value={wishInput}
              onChange={(e) => {
                setWishInput(e.target.value);
                if (treeNotice) setTreeNotice('');
              }}
              placeholder="Apni ek dil ki wish likho, Hani..."
              className="flex-1 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              style={{
                background: 'var(--surface)',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            />
            <button
              type="submit"
              className="btn-primary rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-4 h-4 fill-current" />
              Hang Heart Leaf
            </button>
          </div>

          {treeNotice && (
            <p className="mt-2 text-xs font-medium" style={{ color: 'var(--rose)' }}>
              {treeNotice}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
