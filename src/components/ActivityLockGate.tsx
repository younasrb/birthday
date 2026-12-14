import React from 'react';
import { ArrowUp, Check, Circle, Gift, Lock } from 'lucide-react';
import { CatIllustration } from './CatSvg';

export interface JourneyGateConfig {
  stepNumber: number;
  lockedTitle: string;
  taskTitle: string;
  taskInstruction: string;
  targetSectionId: string;
}

export const JOURNEY_CHECKPOINTS = [
  { step: 1, label: 'Cake', id: 'cake' },
  { step: 2, label: 'Memories', id: 'letter' },
  { step: 3, label: 'Fun Zone', id: 'fun' },
  { step: 4, label: 'Gift Box', id: 'gift-box' },
  { step: 5, label: 'Guestbook', id: 'guestbook' },
  { step: 6, label: 'Finale', id: 'dua' },
];

export const JOURNEY_GATES: Record<number, JourneyGateConfig> = {
  1: {
    stepNumber: 1,
    lockedTitle: 'Dil Se Letter & Memories',
    taskTitle: 'Chapter 1: Cake ki Candles Bujhao',
    taskInstruction:
      'Agla surprise kholne ke liye upar 3D birthday cake ki 5 candles bujhao — ya neeche se sab chapters ek click mein khol lo!',
    targetSectionId: 'cake',
  },
  2: {
    stepNumber: 2,
    lockedTitle: 'Fun Zone (Games, Quizzes & Lanterns)',
    taskTitle: 'Chapter 2: Wish Jar Se 1 Dua Nikalo',
    taskInstruction:
      'Letter, Photos aur Chats enjoy karo, aur neeche Wish Jar se ek pyari dua nikalo — Fun Zone foran khul jayega!',
    targetSectionId: 'wish-jar',
  },
  3: {
    stepNumber: 3,
    lockedTitle: 'Digital Gift Box',
    taskTitle: 'Chapter 3: Fun Zone Mein Koi Bhi 1 Game Khelo',
    taskInstruction:
      'Apni pasand ka koi bhi tab kholo (Tang Karai, Games, Quizzes, Sky Lanterns ya Cats) aur bas 1 activity enjoy karo!',
    targetSectionId: 'fun',
  },
  4: {
    stepNumber: 4,
    lockedTitle: 'Digital Guestbook',
    taskTitle: 'Chapter 4: Gift Box Kholo',
    taskInstruction:
      'Upar Linen Gift Box pe tap karke apna pehla birthday blessing card unwrap karo!',
    targetSectionId: 'gift-box',
  },
  5: {
    stepNumber: 5,
    lockedTitle: 'Meri Dua, Pinky Promise, Signature & Keepsake Card',
    taskTitle: 'Chapter 5: Guestbook Mein Ek Note Likho',
    taskInstruction:
      'Grand Finale kholne ke liye upar Digital Guestbook mein ek pyara sa birthday note post karo!',
    targetSectionId: 'guestbook',
  },
};

export interface LockChecklistItem {
  label: string;
  done: boolean;
}

interface InlineActivityLockProps {
  lockedTitle: string;
  instruction: string;
  checklist?: LockChecklistItem[];
  targetSectionId?: string;
}

export const InlineActivityLock: React.FC<InlineActivityLockProps> = ({
  lockedTitle,
  instruction,
  checklist,
  targetSectionId,
}) => {
  return (
    <div
      aria-label={`Locked: ${lockedTitle}`}
      className="mt-12 pt-10"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <div
        className="paper-card relative max-w-[600px] mx-auto rounded-3xl px-6 py-7 sm:px-8 sm:py-8 text-center overflow-hidden"
        style={{ background: 'var(--card-strong)' }}
      >
        <div
          className="absolute top-0 inset-x-0 h-1"
          style={{ background: 'linear-gradient(90deg, var(--rose), var(--vio), var(--gold))' }}
          aria-hidden="true"
        />

        <div
          className="w-12 h-12 mx-auto rounded-2xl grid place-items-center text-white shadow-[0_10px_22px_rgba(232,70,124,0.26)]"
          style={{ background: 'linear-gradient(135deg, var(--rose), var(--gold))' }}
        >
          <Gift className="w-5 h-5" />
        </div>

        <p
          className="mt-3.5 text-[11px] font-semibold tracking-[0.2em] uppercase"
          style={{ color: 'var(--gold)' }}
        >
          Agla Surprise Ready Hai
        </p>

        <h4 className="font-display text-xl sm:text-2xl font-semibold mt-1 text-balance">
          Next: {lockedTitle}
        </h4>

        <p className="mt-2 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          {instruction}
        </p>

        {checklist && checklist.length > 0 && (
          <div
            className="mt-4 pt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-medium"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            {checklist.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5"
                style={{ color: item.done ? '#16a085' : 'var(--ink)' }}
              >
                {item.done ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 shrink-0 opacity-45" />
                )}
                {item.label}
              </span>
            ))}
          </div>
        )}

        {targetSectionId && (
          <button
            type="button"
            onClick={() =>
              document.getElementById(targetSectionId)?.scrollIntoView({ behavior: 'smooth' })
            }
            className="btn-ghost mt-5 rounded-full px-6 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            Upar Surprise Kholo
          </button>
        )}
      </div>
    </div>
  );
};

interface ActivityLockGateProps {
  unlockedStep: number;
  visibleCheckpoints?: { step: number; label: string; id: string }[];
  onJumpToActivity: (sectionId: string) => void;
  onUnlockAll?: () => void;
}

export const ActivityLockGate: React.FC<ActivityLockGateProps> = ({
  unlockedStep,
  visibleCheckpoints = JOURNEY_CHECKPOINTS,
  onJumpToActivity,
  onUnlockAll,
}) => {
  const gate = JOURNEY_GATES[unlockedStep];
  if (!gate) return null;

  const unlockedVisibleCount = visibleCheckpoints.filter((cp) => cp.step <= unlockedStep).length;

  return (
    <section
      aria-label="Next birthday chapter"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 pt-8 pb-24 text-center"
    >
      <div
        className="paper-card relative max-w-[660px] mx-auto rounded-3xl px-6 py-9 sm:px-10 sm:py-11 overflow-visible"
        style={{ background: 'var(--card-strong)' }}
      >
        {/* Top Rose-Violet-Gold Ribbon Strip */}
        <div
          className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl"
          style={{ background: 'linear-gradient(90deg, var(--rose), var(--vio), var(--gold))' }}
          aria-hidden="true"
        />

        {/* Peeking Curious Birthday Cat */}
        <div
          className="animate-cat-bob w-16 mx-auto -mt-16 mb-2 drop-shadow-[0_12px_18px_rgba(232,70,124,0.24)]"
          aria-hidden="true"
        >
          <CatIllustration color="#f4a259" mood="curious" withHat />
        </div>

        <p
          className="text-[11px] font-semibold tracking-[0.22em] uppercase tabular-nums"
          style={{ color: 'var(--gold)' }}
        >
          Birthday Journey · {unlockedVisibleCount} / {visibleCheckpoints.length} Chapters Open
        </p>

        <h3 className="font-display text-2xl sm:text-4xl font-semibold mt-2 text-balance">
          Agla Surprise Tayyar Hai
        </h3>

        <p
          className="mt-2 font-display italic text-base sm:text-lg"
          style={{ color: 'var(--rose)' }}
        >
          Up Next: {gate.lockedTitle}
        </p>

        <div
          className="mt-5 rounded-2xl px-5 py-4 text-sm sm:text-[15px] leading-relaxed"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            color: 'var(--ink)',
          }}
        >
          <strong
            className="block text-xs uppercase tracking-[0.16em] mb-1"
            style={{ color: 'var(--rose)' }}
          >
            {gate.taskTitle}
          </strong>
          {gate.taskInstruction}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onJumpToActivity(gate.targetSectionId)}
            className="btn-primary rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4" />
            Upar Activity Kholo
          </button>

          {onUnlockAll && (
            <button
              type="button"
              onClick={onUnlockAll}
              className="btn-ghost rounded-full px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-4 h-4" style={{ color: 'var(--rose)' }} />
              Sab Chapters Kholo
            </button>
          )}
        </div>

        {/* Visible Birthday Journey Checkpoints */}
        <div
          className="mt-8 pt-6 grid grid-cols-3 sm:grid-cols-6 gap-2.5"
          style={{ borderTop: '1px solid var(--line)' }}
        >
          {visibleCheckpoints.map((cp, idx) => {
            const isDone = cp.step < unlockedStep;
            const isCurrent = cp.step === unlockedStep;
            return (
              <div key={cp.step} className="flex flex-col items-center gap-1.5">
                <span
                  className="w-7 h-7 rounded-full grid place-items-center text-[11px] font-semibold tabular-nums"
                  style={
                    isDone
                      ? {
                          background: 'linear-gradient(135deg, #29c7ac, #16a085)',
                          color: '#ffffff',
                        }
                      : isCurrent
                        ? {
                            background: 'linear-gradient(135deg, var(--rose), var(--vio))',
                            color: '#ffffff',
                          }
                        : {
                            background: 'var(--surface)',
                            color: 'var(--muted)',
                            border: '1px solid var(--line)',
                          }
                  }
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    idx + 1
                  ) : (
                    <Lock className="w-3 h-3" />
                  )}
                </span>
                <span
                  className="text-[11px] font-medium truncate max-w-full"
                  style={{
                    color: isCurrent
                      ? 'var(--rose)'
                      : isDone
                        ? 'var(--ink)'
                        : 'var(--muted)',
                  }}
                >
                  {cp.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
