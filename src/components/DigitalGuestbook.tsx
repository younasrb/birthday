import React, { useEffect, useState } from 'react';
import { BookHeart, Heart, Send, Trash2 } from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import {
  AVATAR_GRADIENTS,
  GUESTBOOK_UPDATED_EVENT,
  loadGuestbookEntries,
  saveGuestbookEntries,
  STARTER_ENTRIES,
  type GuestbookEntry,
} from '../utils/guestbookStore';

function formatTimestamp(ts: number): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

interface DigitalGuestbookProps {
  onWishPosted?: () => void;
  isNextUnlocked?: boolean;
}

export const DigitalGuestbook: React.FC<DigitalGuestbookProps> = ({
  onWishPosted,
  isNextUnlocked = true,
}) => {
  const [entries, setEntries] = useState<GuestbookEntry[]>(() => loadGuestbookEntries());
  const [author, setAuthor] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const syncEntries = () => {
      setEntries(loadGuestbookEntries());
    };
    window.addEventListener(GUESTBOOK_UPDATED_EVENT, syncEntries);
    window.addEventListener('storage', syncEntries);
    return () => {
      window.removeEventListener(GUESTBOOK_UPDATED_EVENT, syncEntries);
      window.removeEventListener('storage', syncEntries);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanAuthor = author.trim();
    const cleanRelation = relation.trim();
    const cleanMessage = message.trim();

    if (!cleanAuthor) {
      setErrorMsg('Pehle apna naam likho taake Hani ko pata chale kisne wish kiya.');
      return;
    }
    if (!cleanMessage) {
      setErrorMsg('Hani ke liye ek chhota sa heartfelt message likho.');
      return;
    }

    const accentIndex = entries.length % AVATAR_GRADIENTS.length;
    const newEntry: GuestbookEntry = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: cleanAuthor,
      relation: cleanRelation || undefined,
      message: cleanMessage,
      createdAt: Date.now(),
      accent: AVATAR_GRADIENTS[accentIndex],
      loved: false,
    };

    const next = [newEntry, ...entries];
    setEntries(next);
    saveGuestbookEntries(next);

    setAuthor('');
    setRelation('');
    setMessage('');
    setErrorMsg('');
    setFeedback('Tumhari wish guestbook mein save ho gayi!');
    triggerConfetti(window.innerWidth / 2, window.innerHeight / 2.4, 85);
    onWishPosted?.();

    window.setTimeout(() => {
      setFeedback('');
    }, 3200);
  };

  const toggleLove = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const next = entries.map((entry) => {
      if (entry.id !== id) return entry;
      const nowLoved = !entry.loved;
      if (nowLoved) {
        triggerConfetti(e.clientX, e.clientY, 28);
      }
      return { ...entry, loved: nowLoved };
    });
    setEntries(next);
    saveGuestbookEntries(next);
  };

  const deleteEntry = (entryId: string) => {
    const next = entries.filter((item) => item.id !== entryId);
    const updated = next.length > 0 ? next : STARTER_ENTRIES;
    setEntries(updated);
    saveGuestbookEntries(updated);
  };

  return (
    <section
      id="guestbook"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Birthday wishes wall
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center text-balance">
        Digital Guestbook
      </h2>
      <p
        className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed"
        style={{ color: 'var(--muted)' }}
      >
        Friends aur family ke liye jagah — Hani ke liye ek chhota, dil se likha hua birthday
        message chhodo.
      </p>
      {!isNextUnlocked && (
        <p className="mt-2.5 text-xs sm:text-sm font-medium" style={{ color: 'var(--rose)' }}>
          Aakhri surprise (Meri Dua, Pinky Promise &amp; Keepsake Card) unlock karne ke liye ek pyara sa note post karo!
        </p>
      )}

      {/* Sign the Guestbook Form */}
      <form
        onSubmit={handleSubmit}
        className="paper-card max-w-[680px] mx-auto mt-10 rounded-3xl p-6 sm:p-8 text-left"
        style={{ background: 'var(--card-strong)' }}
      >
        <div className="flex items-center gap-2.5 mb-5">
          <span
            className="w-9 h-9 rounded-full grid place-items-center text-white shrink-0 shadow-[0_6px_14px_rgba(232,70,124,0.28)]"
            style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
          >
            <BookHeart className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold leading-tight">
              Write a Birthday Note
            </h3>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Aapka message yahin save rahega
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="guestbook-name"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--muted)' }}
            >
              Your Name
            </label>
            <input
              id="guestbook-name"
              type="text"
              maxLength={40}
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g. Sara, Bhai, Ali..."
              className="w-full rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              style={{
                background: 'var(--surface)',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="guestbook-relation"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--muted)' }}
            >
              Relation (Optional)
            </label>
            <input
              id="guestbook-relation"
              type="text"
              maxLength={32}
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="e.g. Best Friend, Cousin, Bhai"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              style={{
                background: 'var(--surface)',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            />
          </div>
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="guestbook-message"
              className="block text-xs font-medium"
              style={{ color: 'var(--muted)' }}
            >
              Your Message for Hani
            </label>
            <span className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>
              {message.length} / 280
            </span>
          </div>
          <textarea
            id="guestbook-message"
            rows={3}
            maxLength={280}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Happy Birthday Hani! Dil se dua hai ke..."
            className="w-full rounded-xl px-3.5 py-3 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            style={{
              background: 'var(--surface)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
            }}
          />
        </div>

        {errorMsg && (
          <p className="mt-2.5 text-xs font-medium" style={{ color: 'var(--rose)' }}>
            {errorMsg}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span
            className="text-xs sm:text-sm font-medium min-h-[20px]"
            style={{ color: 'var(--gold)' }}
          >
            {feedback}
          </span>
          <button
            type="submit"
            className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Wish Post Karo
          </button>
        </div>
      </form>

      {/* Timestamped Wishes Feed */}
      <div className="max-w-[740px] mx-auto mt-10">
        <div
          className="flex items-center justify-between px-1 pb-3 mb-5 text-xs uppercase tracking-[0.18em] tabular-nums"
          style={{ color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}
        >
          <span>Heartfelt Wishes</span>
          <span>
            {entries.length} {entries.length === 1 ? 'Entry' : 'Entries'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="animate-pop-in paper-card rounded-2xl p-5 sm:p-6 text-left transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full grid place-items-center text-white font-display font-semibold text-sm shrink-0 shadow-[0_6px_14px_rgba(232,70,124,0.22)]"
                    style={{ background: entry.accent }}
                    aria-hidden="true"
                  >
                    {getInitials(entry.author)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h4 className="font-display text-lg font-semibold leading-tight truncate">
                        {entry.author}
                      </h4>
                      {entry.relation && (
                        <span
                          className="text-xs font-medium"
                          style={{ color: 'var(--rose)' }}
                        >
                          · {entry.relation}
                        </span>
                      )}
                    </div>
                    <time
                      dateTime={new Date(entry.createdAt).toISOString()}
                      className="block text-[11px] mt-0.5 tabular-nums"
                      style={{ color: 'var(--muted)' }}
                    >
                      {formatTimestamp(entry.createdAt)}
                    </time>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => toggleLove(entry.id, e)}
                    aria-label={entry.loved ? 'Remove heart from wish' : 'Love this wish'}
                    className="w-8 h-8 rounded-full grid place-items-center cursor-pointer transition-transform hover:scale-110 active:scale-95 border-0"
                    style={{
                      background: entry.loved ? 'rgba(232, 70, 124, 0.14)' : 'var(--surface)',
                      color: entry.loved ? 'var(--rose)' : 'var(--muted)',
                    }}
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      fill={entry.loved ? 'currentColor' : 'none'}
                    />
                  </button>

                  {!entry.isStarter && (
                    <button
                      type="button"
                      onClick={() => deleteEntry(entry.id)}
                      aria-label={`Delete wish from ${entry.author}`}
                      title="Delete wish"
                      className="w-8 h-8 rounded-full grid place-items-center cursor-pointer transition-opacity opacity-60 hover:opacity-100 border-0"
                      style={{
                        background: 'var(--surface)',
                        color: 'var(--muted)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p
                className="mt-3.5 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--ink)' }}
              >
                {entry.message}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
