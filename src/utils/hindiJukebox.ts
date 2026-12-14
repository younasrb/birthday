// Real Full-Length Birthday & Sister Songs Jukebox + Local Reorder / Delete / #1 Top + Live Search + Custom MP3

export interface RealHindiTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  artwork?: string;
  durationSec?: number;
  isCustom?: boolean;
}

const LOCAL_PLAYLIST_STORAGE_KEY = 'hani_curated_playlist_v2';

// Verified full-length modern Birthday & Sister Celebration songs
export const CURATED_BEHNA_SONGS: RealHindiTrack[] = [
  {
    id: 'birthday-bash-honey-singh',
    title: 'Birthday Bash',
    artist: 'Yo Yo Honey Singh, Alfaaz',
    durationSec: 252,
    audioUrl: 'https://aac.saavncdn.com/763/d8ce763a0db6db24e0debdc5aca44d72_160.mp4',
    artwork: 'https://c.saavncdn.com/763/Dilliwaali-Zaalim-Girlfriend-Hindi-2015-500x500.jpg',
  },
  {
    id: 'happy-birthday-sister-2025',
    title: 'Happy Birthday Sister',
    artist: 'Aaysh Gupta',
    durationSec: 155,
    audioUrl: 'https://aac.saavncdn.com/927/b76640a4facf6397830efabe5a7a0a8a_160.mp4',
    artwork: 'https://c.saavncdn.com/927/Happy-Birthday-Sister-Hindi-2025-20260109114001-500x500.jpg',
  },
  {
    id: 'dhaagon-se-baandhaa-arijit',
    title: 'Dhaagon Se Baandhaa',
    artist: 'Arijit Singh, Shreya Ghoshal',
    durationSec: 285,
    audioUrl: 'https://aac.saavncdn.com/440/e850a69fb6056bfbc186c53b6043fb23_160.mp4',
    artwork: 'https://c.saavncdn.com/440/Raksha-Bandhan-Hindi-2022-20230212112927-500x500.jpg',
  },
  {
    id: 'happy-birthday-nakash-aziz',
    title: 'Happy Birthday',
    artist: 'Nakash Aziz',
    durationSec: 257,
    audioUrl: 'https://aac.saavncdn.com/442/c629c5264e1aeca6201f04cc26da06a2_160.mp4',
    artwork: 'https://c.saavncdn.com/442/Ishq-Forever-Hindi-2016-20200507060334-500x500.jpg',
  },
  {
    id: 'meri-behna-swasti',
    title: 'Meri Behna',
    artist: 'Swasti Mehul',
    durationSec: 218,
    audioUrl: 'https://aac.saavncdn.com/475/ae4994746ba4c66e96640004644bc665_160.mp4',
    artwork: 'https://c.saavncdn.com/475/Meri-Behna-Hindi-2022-20220805215927-500x500.jpg',
  },
  {
    id: 'tera-yaar-hoon-main-arijit',
    title: 'Tera Yaar Hoon Main',
    artist: 'Arijit Singh',
    durationSec: 264,
    audioUrl: 'https://aac.saavncdn.com/074/1f7370aa302c7fec4d6b2bec451abbae_160.mp4',
    artwork: 'https://c.saavncdn.com/074/Sonu-Ke-Titu-Ki-Sweety-Hindi-2018-20180214153942-500x500.jpg',
  },
  {
    id: 'tere-saath-hoon-main',
    title: 'Tere Saath Hoon Main',
    artist: 'Nihal Tauro, Himesh Reshammiya',
    durationSec: 345,
    audioUrl: 'https://aac.saavncdn.com/440/54d9e770352c3ada19df81d35273c992_160.mp4',
    artwork: 'https://c.saavncdn.com/440/Raksha-Bandhan-Hindi-2022-20230212112927-500x500.jpg',
  },
  {
    id: 'chhote-tera-birthday-aaya',
    title: 'Chhote Tera Birthday Aaya',
    artist: 'Mika Singh, Sachin-Jigar',
    durationSec: 313,
    audioUrl: 'https://aac.saavncdn.com/153/eb7fdfa5b55b127c6d0d9ac657a08dd1_160.mp4',
    artwork: 'https://c.saavncdn.com/062/Krantiveer-Hindi-2010-20221211092842-500x500.jpg',
  },
  {
    id: 'phoolon-ka-taron-ka-reprise-2025',
    title: 'Phoolon Ka Taron Ka (Reprise)',
    artist: 'Ananya Dwivedi',
    durationSec: 177,
    audioUrl: 'https://aac.saavncdn.com/230/be933b0cdcfb216aea7eeff55663c331_160.mp4',
    artwork: 'https://c.saavncdn.com/230/Phoolon-Ka-Taron-Ka-Reprise-Hindi-2025-20250807113834-500x500.jpg',
  },
  {
    id: 'gallan-goodiyaan-ddd',
    title: 'Gallan Goodiyaan',
    artist: 'Dil Dhadakne Do',
    durationSec: 296,
    audioUrl: 'https://aac.saavncdn.com/240/2a80b5248e85af6a6567011982bc5cfc_160.mp4',
    artwork: 'https://c.saavncdn.com/240/Dil-Dhadakne-Do-Hindi-2015-500x500.jpg',
  },
  {
    id: 'nachde-ne-saare-jasleen',
    title: 'Nachde Ne Saare',
    artist: 'Jasleen Royal, Harshdeep Kaur',
    durationSec: 194,
    audioUrl: 'https://aac.saavncdn.com/752/132481a36fd6e30d543686f32c0628bf_160.mp4',
    artwork: 'https://c.saavncdn.com/752/Ultimate-Dandiya-Party-Hindi-2026-20261009084103-500x500.jpg',
  },
  {
    id: 'london-thumakda-queen',
    title: 'London Thumakda',
    artist: 'Amit Trivedi, Labh Janjua',
    durationSec: 231,
    audioUrl: 'https://aac.saavncdn.com/125/1b203d1d1e51a1bd0035baa481cb1b13_160.mp4',
    artwork: 'https://c.saavncdn.com/125/Queen-2014-500x500.jpg',
  },
];

interface ItunesResult {
  trackId: number;
  trackName?: string;
  artistName?: string;
  previewUrl?: string;
  artworkUrl100?: string;
}

function cleanTrackTitle(raw: string): string {
  return raw.replace(/\s*\(From\s+"[^"]+"\)\s*/i, '').trim();
}

function cleanArtistName(raw: string): string {
  const firstTwo = raw.split(/,|&/).slice(0, 2).map((s) => s.trim()).filter(Boolean);
  return firstTwo.join(', ') || raw;
}

function loadLocalPlaylist(): RealHindiTrack[] {
  if (typeof window === 'undefined') return [...CURATED_BEHNA_SONGS];
  try {
    const raw = localStorage.getItem(LOCAL_PLAYLIST_STORAGE_KEY);
    if (!raw) return [...CURATED_BEHNA_SONGS];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return [...CURATED_BEHNA_SONGS];
    const valid = parsed.filter(
      (item): item is RealHindiTrack =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as RealHindiTrack).id === 'string' &&
        typeof (item as RealHindiTrack).title === 'string' &&
        typeof (item as RealHindiTrack).audioUrl === 'string' &&
        (item as RealHindiTrack).audioUrl.startsWith('https://')
    );
    return valid.length > 0 ? valid : [...CURATED_BEHNA_SONGS];
  } catch {
    return [...CURATED_BEHNA_SONGS];
  }
}

function saveLocalPlaylist(tracks: RealHindiTrack[]): void {
  if (typeof window === 'undefined') return;
  try {
    const persistable = tracks.filter((t) => !t.isCustom && t.audioUrl.startsWith('https://'));
    localStorage.setItem(LOCAL_PLAYLIST_STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // ignore storage errors
  }
}

export function formatSongTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface JukeboxState {
  isPlaying: boolean;
  isLoading: boolean;
  playlist: RealHindiTrack[];
  currentIndex: number;
  currentTrack: RealHindiTrack | null;
  currentTime: number;
  duration: number;
  error: string | null;
}

type JukeboxListener = (state: JukeboxState) => void;

class RealHindiJukeboxEngine {
  private audio: HTMLAudioElement | null = null;
  private playlist: RealHindiTrack[] = loadLocalPlaylist();
  private currentIndex = 0;
  private isPlaying = false;
  private isLoading = false;
  private currentTime = 0;
  private duration = this.playlist[0]?.durationSec ?? 0;
  private error: string | null = null;
  private listeners = new Set<JukeboxListener>();
  private customUrls: string[] = [];
  private lastEmitTime = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audio = new Audio();
      this.audio.preload = 'metadata';
      this.audio.volume = 0.88;
      if (this.playlist[0]) {
        this.audio.src = this.playlist[0].audioUrl;
      }

      this.audio.addEventListener('ended', () => {
        this.nextTrack();
      });

      this.audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.error = null;
        this.emit();
      });

      this.audio.addEventListener('pause', () => {
        if (!this.audio?.ended) {
          this.isPlaying = false;
          this.emit();
        }
      });

      this.audio.addEventListener('loadedmetadata', () => {
        if (this.audio && Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
          this.duration = this.audio.duration;
          this.emit();
        }
      });

      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio) return;
        const now = Date.now();
        this.currentTime = this.audio.currentTime || 0;
        if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
          this.duration = this.audio.duration;
        }
        if (now - this.lastEmitTime >= 320) {
          this.lastEmitTime = now;
          this.emit();
        }
      });

      this.audio.addEventListener('error', () => {
        if (this.playlist.length > 1 && this.isPlaying) {
          this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
          this.loadAndPlayCurrent();
        } else {
          this.isPlaying = false;
          this.emit();
        }
      });
    }
  }

  subscribe(listener: JukeboxListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): JukeboxState {
    const track = this.playlist[this.currentIndex] ?? null;
    return {
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      playlist: this.playlist,
      currentIndex: this.currentIndex,
      currentTrack: track,
      currentTime: this.currentTime,
      duration: this.duration || track?.durationSec || 0,
      error: this.error,
    };
  }

  private emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  private loadAndPlayCurrent() {
    const track = this.playlist[this.currentIndex];
    if (!track || !this.audio) return;

    const changingTrack = this.audio.src !== track.audioUrl;
    if (changingTrack) {
      this.audio.src = track.audioUrl;
      this.currentTime = 0;
      this.duration = track.durationSec ?? 0;
    }

    this.isPlaying = true;
    this.error = null;
    this.emit();

    const playPromise = this.audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        this.isPlaying = false;
        this.emit();
      });
    }
  }

  play(): void {
    if (this.playlist.length === 0) return;
    this.loadAndPlayCurrent();
  }

  pause(): void {
    this.audio?.pause();
    this.isPlaying = false;
    this.emit();
  }

  toggle(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  seek(seconds: number): void {
    if (!this.audio) return;
    const max =
      Number.isFinite(this.audio.duration) && this.audio.duration > 0
        ? this.audio.duration
        : this.duration;
    const clamped = Math.max(0, Math.min(seconds, max || 0));
    this.audio.currentTime = clamped;
    this.currentTime = clamped;
    this.emit();
  }

  nextTrack(): void {
    if (this.playlist.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
    this.loadAndPlayCurrent();
  }

  prevTrack(): void {
    if (this.playlist.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
    this.loadAndPlayCurrent();
  }

  playTrackAt(index: number): void {
    if (index < 0 || index >= this.playlist.length) return;
    this.currentIndex = index;
    this.loadAndPlayCurrent();
  }

  setAsTopTrack(index: number): void {
    if (index <= 0 || index >= this.playlist.length) return;
    const activeId = this.playlist[this.currentIndex]?.id;
    const next = [...this.playlist];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    this.playlist = next;

    if (this.isPlaying && activeId) {
      const idx = next.findIndex((t) => t.id === activeId);
      this.currentIndex = idx !== -1 ? idx : 0;
    } else {
      this.currentIndex = 0;
      if (this.audio && picked) {
        this.audio.src = picked.audioUrl;
        this.currentTime = 0;
        this.duration = picked.durationSec ?? 0;
      }
    }
    saveLocalPlaylist(this.playlist);
    this.emit();
  }

  moveTrack(index: number, direction: 'up' | 'down'): void {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (
      index < 0 ||
      index >= this.playlist.length ||
      targetIndex < 0 ||
      targetIndex >= this.playlist.length
    ) {
      return;
    }

    const activeId = this.playlist[this.currentIndex]?.id;
    const next = [...this.playlist];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    this.playlist = next;

    if (this.isPlaying && activeId) {
      const idx = next.findIndex((t) => t.id === activeId);
      this.currentIndex = idx !== -1 ? idx : 0;
    } else {
      this.currentIndex = 0;
      if (this.audio && next[0] && this.audio.src !== next[0].audioUrl) {
        this.audio.src = next[0].audioUrl;
        this.currentTime = 0;
        this.duration = next[0].durationSec ?? 0;
      }
    }
    saveLocalPlaylist(this.playlist);
    this.emit();
  }

  removeTrack(index: number): void {
    if (index < 0 || index >= this.playlist.length) return;
    const wasPlaying = this.isPlaying;
    const wasCurrent = index === this.currentIndex;
    const activeId = this.playlist[this.currentIndex]?.id;

    const next = this.playlist.filter((_, i) => i !== index);
    this.playlist = next;

    if (next.length === 0) {
      this.audio?.pause();
      this.isPlaying = false;
      this.currentIndex = 0;
      this.currentTime = 0;
      this.duration = 0;
      if (this.audio) this.audio.src = '';
    } else if (wasCurrent) {
      this.currentIndex = Math.min(index, next.length - 1);
      if (wasPlaying) {
        this.loadAndPlayCurrent();
      } else if (this.audio) {
        this.audio.src = next[this.currentIndex].audioUrl;
        this.currentTime = 0;
        this.duration = next[this.currentIndex].durationSec ?? 0;
      }
    } else if (activeId) {
      const idx = next.findIndex((t) => t.id === activeId);
      this.currentIndex = idx !== -1 ? idx : 0;
    }

    saveLocalPlaylist(this.playlist);
    this.emit();
  }

  resetDefaultPlaylist(): void {
    const localCustom = this.playlist.filter((t) => t.isCustom);
    this.playlist = [...localCustom, ...CURATED_BEHNA_SONGS];
    this.currentIndex = 0;
    if (this.audio && this.playlist[0]) {
      this.audio.src = this.playlist[0].audioUrl;
      this.currentTime = 0;
      this.duration = this.playlist[0].durationSec ?? 0;
    }
    saveLocalPlaylist(this.playlist);
    this.emit();
  }

  playExternalTrack(track: RealHindiTrack): void {
    const existingIdx = this.playlist.findIndex((t) => t.id === track.id);
    if (existingIdx !== -1) {
      this.playTrackAt(existingIdx);
      return;
    }
    this.playlist = [track, ...this.playlist];
    this.currentIndex = 0;
    if (!track.isCustom) {
      saveLocalPlaylist(this.playlist);
    }
    this.emit();
    this.loadAndPlayCurrent();
  }

  loadCustomFile(file: File): void {
    const url = URL.createObjectURL(file);
    this.customUrls.push(url);
    const customTrack: RealHindiTrack = {
      id: `custom-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Your Full Song',
      audioUrl: url,
      isCustom: true,
    };
    this.playExternalTrack(customTrack);
  }

  async searchHindiSongs(query: string): Promise<RealHindiTrack[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&media=music&entity=song&country=IN&limit=6`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: ItunesResult[] };
    return (data.results ?? [])
      .filter((r): r is ItunesResult & { previewUrl: string } => Boolean(r.previewUrl))
      .map((r) => ({
        id: String(r.trackId),
        title: cleanTrackTitle(r.trackName || 'Hindi Song'),
        artist: cleanArtistName(r.artistName || 'Bollywood'),
        audioUrl: r.previewUrl,
        artwork: r.artworkUrl100,
        durationSec: 30,
      }));
  }

  destroy(): void {
    this.pause();
    if (this.audio) {
      this.audio.src = '';
    }
    this.customUrls.forEach((u) => URL.revokeObjectURL(u));
    this.customUrls = [];
  }
}

export const hindiJukebox = new RealHindiJukeboxEngine();
