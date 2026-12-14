export const GUESTBOOK_STORAGE_KEY = 'hani_digital_guestbook_v1';
export const GUESTBOOK_UPDATED_EVENT = 'hani:guestbook-updated';

export interface GuestbookEntry {
  id: string;
  author: string;
  relation?: string;
  message: string;
  createdAt: number;
  accent: string;
  loved?: boolean;
  isStarter?: boolean;
}

export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #e8467c, #ff85b3)',
  'linear-gradient(135deg, #7b5cff, #b892ff)',
  'linear-gradient(135deg, #f4a259, #ffd166)',
  'linear-gradient(135deg, #52c6c2, #7b5cff)',
  'linear-gradient(135deg, #e8467c, #7b5cff)',
];

export const STARTER_ENTRIES: GuestbookEntry[] = [
  {
    id: 'starter-bhai',
    author: 'Tumhara Bhai',
    relation: 'Always here for you',
    message:
      'Happy Birthday meri choti behna Hani! Allah tumhein hamesha hansta muskurata rakhe, aur har khwab poora kare. Chahe jitni bhi doori ho, bhai hamesha tumhare saath hai.',
    createdAt: new Date(2026, 11, 15, 0, 0).getTime(),
    accent: AVATAR_GRADIENTS[0],
    loved: true,
    isStarter: true,
  },
  {
    id: 'starter-cats',
    author: 'Milo, Luna & Coco',
    relation: 'Cat Squad',
    message:
      'Meow! Happy Birthday Hani! Aaj ke din extra treats, warm naps aur bohot saara birthday cake milna chahiye. Purr-fect saal mubarak!',
    createdAt: new Date(2026, 11, 15, 0, 5).getTime(),
    accent: AVATAR_GRADIENTS[2],
    loved: false,
    isStarter: true,
  },
];

export function loadGuestbookEntries(): GuestbookEntry[] {
  if (typeof window === 'undefined') return STARTER_ENTRIES;
  try {
    const raw = localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) return STARTER_ENTRIES;
    const parsed = JSON.parse(raw) as GuestbookEntry[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return STARTER_ENTRIES;
  } catch {
    return STARTER_ENTRIES;
  }
}

export function saveGuestbookEntries(entries: GuestbookEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(GUESTBOOK_UPDATED_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function addGuestbookWish(params: {
  author: string;
  relation?: string;
  message: string;
}): GuestbookEntry {
  const existing = loadGuestbookEntries();
  const cleanAuthor = params.author.trim() || 'Special Guest';
  const cleanRelation = params.relation?.trim() || undefined;
  const cleanMessage = params.message.trim();

  const newEntry: GuestbookEntry = {
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    author: cleanAuthor,
    relation: cleanRelation,
    message: cleanMessage,
    createdAt: Date.now(),
    accent: AVATAR_GRADIENTS[existing.length % AVATAR_GRADIENTS.length],
    loved: false,
  };

  saveGuestbookEntries([newEntry, ...existing]);
  return newEntry;
}
