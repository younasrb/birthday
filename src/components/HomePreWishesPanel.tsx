import React, { useEffect, useState } from 'react';
import { Check, Heart, MessageSquareHeart, Send, Sparkles, Trash2 } from 'lucide-react';
import { playPopSound, triggerConfetti } from '../utils/confetti';
import {
  addGuestbookWish,
  GUESTBOOK_UPDATED_EVENT,
  loadGuestbookEntries,
  saveGuestbookEntries,
  STARTER_ENTRIES,
  type GuestbookEntry,
} from '../utils/guestbookStore';

const QUICK_PRE_WISHES = [
  {
    label: 'Advance Dua',
    text: 'Advance Happy Birthday Hani! Allah tumhein hamesha khush, sehatmand aur kamyab rakhe!',
  },
  {
    label: 'Excited for 15 Dec',
    text: '15 December ka besabri se intezaar hai! Advance Happy Birthday Hani, have the best year ahead!',
  },
  {
    label: 'Sweet Wishes',
    text: 'Wishing you endless smiles, peace, and magical moments before your special day, Hani!',
  },
  {
    label: 'Cake & Party',
    text: 'Advance Janamdin Mubarak Hani! Taiyaar raho bohot saare cake aur pyare surprises ke liye!',
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatWishTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export const HomePreWishesPanel: React.FC = () => {
  const [wishes, setWishes] = useState<GuestbookEntry[]>(() => loadGuestbookEntries());
  const [authorName, setAuthorName] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const sync = () => setWishes(loadGuestbookEntries());
    window.addEventListener(GUESTBOOK_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(GUESTBOOK_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const publishWish = (textToSend: string, cx?: number, cy?: number) => {
    const cleanMsg = textToSend.trim().slice(0, 280);
    if (!cleanMsg) {
      setErrorMsg('Pehle Hani ke liye ek pyara sa birthday message likhein.');
      return;
    }

    const cleanName = authorName.trim().slice(0, 50) || 'Special Guest';
    const cleanRelation = relation.trim().slice(0, 40) || 'Birthday Wish';

    addGuestbookWish({
      author: cleanName,
      relation: cleanRelation,
      message: cleanMsg,
    });

    playPopSound();
    triggerConfetti(cx ?? window.innerWidth * 0.6, cy ?? window.innerHeight * 0.42, 85);
    setMessage('');
    setRelation('');
    setErrorMsg('');
    setSuccessMsg('Aapki Birthday Wish Hani ke liye save ho gayi!');
    window.setTimeout(() => setSuccessMsg(''), 3500);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    publishWish(message);
  };

  const handleDeleteWish = (wishId: string) => {
    const next = wishes.filter((item) => item.id !== wishId);
    const updated = next.length > 0 ? next : STARTER_ENTRIES;
    setWishes(updated);
    saveGuestbookEntries(updated);
  };

  return (
    <div className="paper-card relative w-full rounded-3xl p-5 sm:p-7 text-left flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl grid place-items-center text-white shrink-0 shadow-[0_8px_18px_rgba(232,70,124,0.26)]"
            style={{ background: 'linear-gradient(135deg, var(--rose), var(--gold))' }}
          >
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p
              className="text-[11px] font-semibold tracking-[0.2em] uppercase"
              style={{ color: 'var(--gold)' }}
            >
              Birthday Wishes Wall
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold leading-tight">
              Wishes for Hani
            </h2>
          </div>
        </div>
        <span
          className="text-xs font-semibold tabular-nums shrink-0 pt-1"
          style={{ color: 'var(--rose)' }}
        >
          {wishes.length} {wishes.length === 1 ? 'Wish' : 'Wishes'}
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
        Hani ke liye apni pyari birthday wish ya dua yahan likhein — bina kisi login ke seedha save
        ho jayegi!
      </p>

      {/* One-Click Pre-Written Quick Wishes */}
      <div className="mt-4">
        <div
          className="text-[11px] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5"
          style={{ color: 'var(--muted)' }}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
          <span>1-Click Wish Bhejein</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_PRE_WISHES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={(e) => publishWish(preset.text, e.clientX, e.clientY)}
              className="group rounded-xl p-2.5 text-left cursor-pointer transition-all hover:-translate-y-0.5"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
              }}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-0.5">
                <span style={{ color: 'var(--gold)' }}>{preset.label}</span>
                <span
                  className="inline-flex items-center gap-0.5"
                  style={{ color: 'var(--rose)' }}
                >
                  Send <Send className="w-2.5 h-2.5" />
                </span>
              </div>
              <p
                className="text-[11.5px] leading-snug line-clamp-2"
                style={{ color: 'var(--ink)' }}
              >
                {preset.text}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Pre-Wish Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="mt-4 rounded-2xl p-3.5 sm:p-4 space-y-2.5"
        style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={50}
            value={authorName}
            onChange={(e) => {
              setAuthorName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Apna Naam (e.g. Sara, Ali...)"
            aria-label="Your Name"
            className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            style={{
              background: 'var(--card-strong)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
            }}
          />
          <input
            type="text"
            maxLength={40}
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder="Relation (Optional: Friend, Cousin)"
            aria-label="Relation (Optional)"
            className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            style={{
              background: 'var(--card-strong)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
            }}
          />
        </div>

        <div className="relative">
          <textarea
            rows={2}
            maxLength={280}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Hani ke liye apni birthday wish ya dua likhein..."
            aria-label="Birthday Wish Message"
            className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            style={{
              background: 'var(--card-strong)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
            }}
          />
          <span
            className="absolute bottom-2 right-2.5 text-[10px] tabular-nums pointer-events-none"
            style={{ color: 'var(--muted)' }}
          >
            {message.length}/280
          </span>
        </div>

        {errorMsg && (
          <p className="text-xs font-medium" style={{ color: 'var(--rose)' }}>
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            {successMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <button
            type="submit"
            className="btn-primary rounded-full px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            Wish Post Karo
          </button>
        </div>
      </form>

      {/* Wishes Feed */}
      <div className="mt-4 flex-1 flex flex-col min-h-0">
        <div
          className="flex items-center justify-between pb-2 mb-2.5 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}
        >
          <span className="inline-flex items-center gap-1.5">
            <Heart className="w-3 h-3 fill-current" style={{ color: 'var(--rose)' }} />
            Wishes Wall
          </span>
          <span>Newest First</span>
        </div>

        <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
          {wishes.map((w) => (
            <article
              key={w.id}
              className="animate-pop-in rounded-2xl p-3 flex items-start gap-2.5"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
              }}
            >
              <div
                className="w-8 h-8 rounded-full grid place-items-center text-white font-display font-semibold text-xs shrink-0"
                style={{ background: w.accent }}
                aria-hidden="true"
              >
                {getInitials(w.author)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold truncate">{w.author}</span>
                    {w.relation && (
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: 'var(--rose)' }}
                      >
                        · {w.relation}
                      </span>
                    )}
                    <span
                      className="text-[10px] tabular-nums"
                      style={{ color: 'var(--muted)' }}
                    >
                      {formatWishTime(w.createdAt)}
                    </span>
                  </div>
                  {!w.isStarter && (
                    <button
                      type="button"
                      onClick={() => handleDeleteWish(w.id)}
                      aria-label={`Delete wish from ${w.author}`}
                      title="Delete wish"
                      className="w-6 h-6 rounded-full grid place-items-center cursor-pointer opacity-60 hover:opacity-100 border-0 bg-transparent shrink-0"
                      style={{ color: 'var(--muted)' }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <p
                  className="mt-1 text-xs leading-relaxed whitespace-pre-line"
                  style={{ color: 'var(--ink)' }}
                >
                  {w.message}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
