import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageSquareHeart,
  PenLine,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { setCatMood } from '../utils/catMood';
import { playPopSound, triggerConfetti } from '../utils/confetti';
import { addGuestbookWish } from '../utils/guestbookStore';

interface PreWrittenWish {
  id: string;
  tag: string;
  title: string;
  text: string;
}

const PRE_WRITTEN_WISHES: PreWrittenWish[] = [
  {
    id: 'dua',
    tag: 'Dil Se Dua',
    title: 'Blessings & Happiness',
    text: 'Happy Birthday Hani! Allah tumhein hamesha khush, sehatmand aur kamyab rakhe. Tumhari har pyari dua qubool ho!',
  },
  {
    id: 'warm',
    tag: 'Heartfelt',
    title: 'Bright New Year',
    text: 'Wishing you the brightest, happiest birthday Hani! May this new year bring endless smiles, peace, and beautiful memories.',
  },
  {
    id: 'cake',
    tag: 'Celebration',
    title: 'Cake & Surprises',
    text: 'Happy Birthday Hani! Aaj ke din bohot saara cake, sweet surprises aur non-stop khushiyan milni chahiye!',
  },
  {
    id: 'cats',
    tag: 'Cat Squad',
    title: 'Purr-fect Birthday',
    text: 'Meow-velous Birthday Hani! May your year be as cozy, playful, and full of love as your favorite cats!',
  },
  {
    id: 'shine',
    tag: 'Roman Urdu',
    title: 'Hamesha Muskurati Raho',
    text: 'Janamdin Mubarak Hani! Hamesha aise hi muskurati raho aur apni pyari roshni se sabke chehron par khushi laati raho.',
  },
  {
    id: 'dec15',
    tag: '15 December',
    title: 'Special Day Wishes',
    text: 'Happy 15 December Hani! Sending you lots of love, warm wishes, and prayers for an unforgettable year ahead.',
  },
];

type ModalTab = 'quick' | 'custom';

interface BirthdayWishesModalProps {
  open: boolean;
  defaultAuthor?: string;
  onClose: () => void;
  onWishSent?: (author: string, message: string) => void;
}

export const BirthdayWishesModal: React.FC<BirthdayWishesModalProps> = ({
  open,
  defaultAuthor = '',
  onClose,
  onWishSent,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('quick');
  const [author, setAuthor] = useState(defaultAuthor);
  const [relation, setRelation] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentWish, setSentWish] = useState<{ author: string; message: string } | null>(null);
  const [sentCount, setSentCount] = useState(0);

  // Sync default author when user profile finishes loading (without overwriting typed text)
  useEffect(() => {
    if (defaultAuthor && !author) {
      setAuthor(defaultAuthor);
    }
  }, [defaultAuthor, author]);

  // Reset confirmation view whenever modal is freshly reopened
  useEffect(() => {
    if (open) {
      setErrorMsg('');
      setSentWish(null);
    }
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const commitWish = (
    messageText: string,
    originX?: number,
    originY?: number
  ) => {
    const cleanAuthor = author.trim() || defaultAuthor.trim() || 'Special Guest';
    const cleanMessage = messageText.trim();
    if (!cleanMessage) return;

    const saved = addGuestbookWish({
      author: cleanAuthor,
      relation: relation.trim() || undefined,
      message: cleanMessage,
    });

    playPopSound();
    triggerConfetti(
      originX ?? window.innerWidth * 0.5,
      originY ?? window.innerHeight * 0.42,
      90
    );
    setCatMood('happy', {
      line: `Aww! ${saved.author} ki pyari birthday wish Hani ke liye save ho gayi!`,
      durationMs: 4200,
    });

    setSentWish({ author: saved.author, message: saved.message });
    setSentCount((c) => c + 1);
    setCustomMessage('');
    setErrorMsg('');
    onWishSent?.(saved.author, saved.message);
  };

  const handleQuickWishClick = (
    wish: PreWrittenWish,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    commitWish(wish.text, e.clientX, e.clientY);
  };

  const handleCustomSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!customMessage.trim()) {
      setErrorMsg('Pehle Hani ke liye apna pyara sa birthday message likhein.');
      return;
    }
    commitWish(customMessage);
  };

  return (
    <div
      className="fixed inset-0 z-[220] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="birthday-wishes-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-pop-in paper-card relative w-full max-w-[660px] max-h-[90vh] rounded-3xl overflow-hidden flex flex-col"
        style={{ background: 'var(--card-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 sm:px-7 py-4 sm:py-5 flex items-start justify-between gap-4 shrink-0"
          style={{
            background: 'var(--surface)',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl grid place-items-center text-white shrink-0 shadow-[0_8px_20px_rgba(232,70,124,0.28)]"
              style={{ background: 'linear-gradient(135deg, var(--rose), var(--gold))' }}
            >
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div className="min-w-0 text-left">
              <p
                className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                style={{ color: 'var(--gold)' }}
              >
                15 December · Send Love to Hani
              </p>
              <h2
                id="birthday-wishes-modal-title"
                className="font-display text-xl sm:text-2xl font-semibold leading-tight"
              >
                Birthday Wishes for Hani
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Birthday Wishes modal"
            className="btn-ghost w-9 h-9 rounded-full grid place-items-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5 text-left">
          {sentWish ? (
            /* Confirmation View */
            <div className="py-4 text-center space-y-4">
              <div
                className="w-14 h-14 mx-auto rounded-full grid place-items-center text-white shadow-[0_10px_26px_rgba(22,160,133,0.3)]"
                style={{ background: 'linear-gradient(135deg, #16a085, #29c7ac)' }}
              >
                <Check className="w-7 h-7" />
              </div>

              <div>
                <h3 className="font-display text-2xl font-semibold">
                  Wish Sent to Hani!
                </h3>
                <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                  Aapki pyari dua Hani ke Digital Guestbook wall par save ho gayi hai.
                </p>
              </div>

              <div
                className="rounded-2xl p-4 sm:p-5 text-left max-w-[500px] mx-auto"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-2">
                  <span style={{ color: 'var(--rose)' }}>From {sentWish.author}</span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--gold)' }}>
                    <Heart className="w-3.5 h-3.5 fill-current" /> Saved
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                  &ldquo;{sentWish.message}&rdquo;
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSentWish(null)}
                  className="btn-ghost rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--gold)' }} />
                  Send Another Wish
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Explore Celebration
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Compact Sender Identity Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="wishes-modal-author"
                    className="block text-xs font-medium mb-1"
                    style={{ color: 'var(--muted)' }}
                  >
                    Your Name
                  </label>
                  <input
                    id="wishes-modal-author"
                    type="text"
                    maxLength={40}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Sara, Ali, Best Friend..."
                    className="w-full rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
                    style={{
                      background: 'var(--surface)',
                      color: 'var(--ink)',
                      border: '1px solid var(--line)',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="wishes-modal-relation"
                    className="block text-xs font-medium mb-1"
                    style={{ color: 'var(--muted)' }}
                  >
                    Relation (Optional)
                  </label>
                  <input
                    id="wishes-modal-relation"
                    type="text"
                    maxLength={32}
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    placeholder="e.g. Friend, Cousin, Sister"
                    className="w-full rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
                    style={{
                      background: 'var(--surface)',
                      color: 'var(--ink)',
                      border: '1px solid var(--line)',
                    }}
                  />
                </div>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('quick');
                    setErrorMsg('');
                  }}
                  className="rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                  style={
                    activeTab === 'quick'
                      ? {
                          background: 'linear-gradient(100deg, var(--rose), var(--vio))',
                          color: '#ffffff',
                          border: '1px solid transparent',
                        }
                      : {
                          background: 'var(--surface)',
                          color: 'var(--ink)',
                          border: '1px solid var(--line)',
                        }
                  }
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  One-Click Wishes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('custom');
                    setErrorMsg('');
                  }}
                  className="rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                  style={
                    activeTab === 'custom'
                      ? {
                          background: 'linear-gradient(100deg, var(--rose), var(--vio))',
                          color: '#ffffff',
                          border: '1px solid transparent',
                        }
                      : {
                          background: 'var(--surface)',
                          color: 'var(--ink)',
                          border: '1px solid var(--line)',
                        }
                  }
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Write Custom Message
                </button>
                {sentCount > 0 && (
                  <span
                    className="ml-auto text-xs font-semibold"
                    style={{ color: 'var(--gold)' }}
                  >
                    {sentCount} {sentCount === 1 ? 'wish' : 'wishes'} sent
                  </span>
                )}
              </div>

              {activeTab === 'quick' ? (
                /* One-Click Pre-Written Wishes Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRE_WRITTEN_WISHES.map((wish) => (
                    <button
                      key={wish.id}
                      type="button"
                      onClick={(e) => handleQuickWishClick(wish, e)}
                      className="group rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--line)',
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className="text-[11px] font-semibold uppercase tracking-wider"
                            style={{ color: 'var(--gold)' }}
                          >
                            {wish.tag}
                          </span>
                          <span
                            className="text-[11px] font-semibold inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
                            style={{ color: 'var(--rose)' }}
                          >
                            Send <Send className="w-3 h-3" />
                          </span>
                        </div>
                        <p
                          className="text-xs sm:text-[13px] leading-relaxed"
                          style={{ color: 'var(--ink)' }}
                        >
                          {wish.text}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                /* Custom Wish Composer */
                <form onSubmit={handleCustomSubmit} className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="wishes-modal-custom-msg"
                        className="block text-xs font-medium"
                        style={{ color: 'var(--muted)' }}
                      >
                        Your Personal Message for Hani
                      </label>
                      <span
                        className="text-[11px] tabular-nums"
                        style={{ color: 'var(--muted)' }}
                      >
                        {customMessage.length} / 280
                      </span>
                    </div>
                    <textarea
                      id="wishes-modal-custom-msg"
                      rows={4}
                      maxLength={280}
                      value={customMessage}
                      onChange={(e) => {
                        setCustomMessage(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Happy Birthday Hani! Dil se dua hai ke..."
                      className="w-full rounded-2xl px-4 py-3 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-pink-400/50"
                      style={{
                        background: 'var(--surface)',
                        color: 'var(--ink)',
                        border: '1px solid var(--line)',
                      }}
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium" style={{ color: 'var(--rose)' }}>
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      type="submit"
                      className="btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Send Wish to Hani
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!sentWish && (
          <div
            className="px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 shrink-0"
            style={{
              background: 'var(--surface)',
              borderTop: '1px solid var(--line)',
            }}
          >
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Aapki wish seedha Hani ke Guestbook mein save hogi.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
