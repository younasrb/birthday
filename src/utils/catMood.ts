// Shared Cat Companion Mood Store (Pub/Sub)

export type CatMood = 'neutral' | 'happy' | 'surprised' | 'sleepy' | 'curious';

export interface CatMoodState {
  mood: CatMood;
  line: string | null;
  updatedAt: number;
}

export const CAT_MOOD_META: Record<
  CatMood,
  { label: string; accent: string }
> = {
  neutral: { label: 'Chilling', accent: '#c28828' },
  happy: { label: 'Happy', accent: '#e8467c' },
  surprised: { label: 'Surprised', accent: '#7b5cff' },
  sleepy: { label: 'Sleepy', accent: '#6d72c3' },
  curious: { label: 'Curious', accent: '#d98a4e' },
};

type MoodListener = (state: CatMoodState) => void;

let currentState: CatMoodState = {
  mood: 'neutral',
  line: null,
  updatedAt: Date.now(),
};

const listeners = new Set<MoodListener>();
let resetTimer: number | null = null;

function emit() {
  listeners.forEach((fn) => fn(currentState));
}

export function getCatMoodState(): CatMoodState {
  return currentState;
}

export function setCatMood(
  mood: CatMood,
  options?: { line?: string; durationMs?: number }
): void {
  if (resetTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(resetTimer);
    resetTimer = null;
  }

  currentState = {
    mood,
    line: options?.line ?? null,
    updatedAt: Date.now(),
  };
  emit();

  if (options?.durationMs && typeof window !== 'undefined') {
    resetTimer = window.setTimeout(() => {
      resetTimer = null;
      currentState = {
        mood: 'neutral',
        line: null,
        updatedAt: Date.now(),
      };
      emit();
    }, options.durationMs);
  }
}

export function subscribeCatMood(listener: MoodListener): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}
