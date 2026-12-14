import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpToLine,
  Check,
  ChevronDown,
  ChevronUp,
  Disc3,
  Heart,
  ListMusic,
  Music,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import {
  formatSongTime,
  hindiJukebox,
  type JukeboxState,
  type RealHindiTrack,
} from '../utils/hindiJukebox';

interface HindiMusicPlayerProps {
  musicState: JukeboxState;
  onUserPlay: () => void;
  onUserPause: () => void;
}

export const HindiMusicPlayer: React.FC<HindiMusicPlayerProps> = ({
  musicState,
  onUserPlay,
  onUserPause,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<RealHindiTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState<string>('');
  const audioUploadRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const track = musicState.currentTrack;
  const totalDuration = musicState.duration || track?.durationSec || 0;
  const progressPct =
    totalDuration > 0
      ? Math.min(100, Math.max(0, (musicState.currentTime / totalDuration) * 100))
      : 0;

  const flashNotice = (msg: string) => {
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    setNotice(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice('');
    }, 2400);
  };

  const handleTogglePlay = () => {
    if (musicState.isPlaying) {
      onUserPause();
      hindiJukebox.pause();
    } else {
      onUserPlay();
      hindiJukebox.play();
      triggerConfetti(window.innerWidth - 70, window.innerHeight - 60, 40);
    }
  };

  const handleNext = () => {
    onUserPlay();
    hindiJukebox.nextTrack();
  };

  const handlePrev = () => {
    onUserPlay();
    hindiJukebox.prevTrack();
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    hindiJukebox.seek(val);
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const results = await hindiJukebox.searchHindiSongs(searchQuery);
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleUploadCustom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUserPlay();
    hindiJukebox.loadCustomFile(file);
    triggerConfetti(window.innerWidth - 70, window.innerHeight - 60, 50);
    e.target.value = '';
  };

  const handleMakeTop = (idx: number, title: string) => {
    hindiJukebox.setAsTopTrack(idx);
    flashNotice(`"${title}" sab se upar (#1) set ho gaya!`);
  };

  const handleMove = (idx: number, direction: 'up' | 'down') => {
    hindiJukebox.moveTrack(idx, direction);
    flashNotice('Playlist order update ho gaya!');
  };

  const handleDelete = (idx: number, title: string) => {
    hindiJukebox.removeTrack(idx);
    flashNotice(`"${title}" playlist se hata diya!`);
  };

  const handleResetDefaults = () => {
    hindiJukebox.resetDefaultPlaylist();
    flashNotice('Default songs wapas aa gaye!');
  };

  return (
    <div className="relative flex flex-col items-end">
      <input
        ref={audioUploadRef}
        type="file"
        accept="audio/*"
        onChange={handleUploadCustom}
        className="hidden"
      />

      {/* Expandable Birthday & Sister Playlist + Reorder/Delete + Live Search Drawer */}
      {drawerOpen && (
        <div
          className="animate-pop-in paper-card mb-2.5 w-[min(395px,calc(100vw-2rem))] rounded-3xl p-4 text-left shadow-2xl"
          style={{ background: 'var(--card-strong)' }}
        >
          <div
            className="flex items-center justify-between gap-2 pb-2.5 mb-3"
            style={{ borderBottom: '1px solid var(--line)' }}
          >
            <div className="min-w-0">
              <h4 className="font-display text-base font-semibold leading-tight flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 fill-current shrink-0" style={{ color: 'var(--rose)' }} />
                <span className="truncate">Birthday &amp; Sister Special</span>
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                Modern Birthday Party &amp; Behna Songs for Hani
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close playlist"
              className="w-7 h-7 rounded-full grid place-items-center cursor-pointer border-0 shrink-0"
              style={{ background: 'var(--surface)', color: 'var(--ink)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {notice && (
            <div
              className="animate-pop-in mb-2.5 rounded-xl px-3 py-1.5 text-[11px] font-medium flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300"
              style={{
                background: 'color-mix(in srgb, #10b981 12%, var(--surface))',
                border: '1px solid color-mix(in srgb, #10b981 30%, var(--line))',
              }}
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{notice}</span>
            </div>
          )}

          {/* Interactive Full-Track Progress & Seek Scrubber */}
          {track && (
            <div
              className="mb-3 rounded-2xl p-2.5"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
                  {track.title}
                </span>
                <span
                  className="text-[10px] font-mono tabular-nums shrink-0"
                  style={{ color: 'var(--rose)' }}
                >
                  {formatSongTime(musicState.currentTime)} / {formatSongTime(totalDuration)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={totalDuration || 100}
                step={1}
                value={Math.min(musicState.currentTime, totalDuration || 100)}
                onChange={handleSeek}
                aria-label="Seek song position"
                className="w-full h-1.5 rounded-full cursor-pointer accent-pink-500"
              />
            </div>
          )}

          {/* Search Any Song */}
          <form onSubmit={handleSearch} className="flex items-center gap-1.5 mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Birthday or Sister song..."
              className="flex-1 min-w-0 rounded-full px-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              style={{
                background: 'var(--surface)',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            />
            <button
              type="submit"
              disabled={searching}
              aria-label="Search song"
              className="btn-primary w-8 h-8 rounded-full grid place-items-center cursor-pointer shrink-0 disabled:opacity-60"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mb-3 pb-2.5" style={{ borderBottom: '1px solid var(--line)' }}>
              <div
                className="flex items-center justify-between text-[10px] uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--gold)' }}
              >
                <span>Search Results (Tap to add as #1 Top)</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchResults([]);
                    setSearchQuery('');
                  }}
                  className="bg-transparent border-0 p-0 text-[10px] cursor-pointer underline"
                  style={{ color: 'var(--muted)' }}
                >
                  Clear
                </button>
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1 no-scrollbar">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onUserPlay();
                      hindiJukebox.playExternalTrack(item);
                      flashNotice(`"${item.title}" #1 Top par add ho gaya!`);
                    }}
                    className="w-full flex items-center gap-2.5 p-1.5 rounded-xl text-left cursor-pointer border-0 transition-colors hover:opacity-90"
                    style={{ background: 'var(--surface)', color: 'var(--ink)' }}
                  >
                    {item.artwork ? (
                      <img
                        src={item.artwork}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <span
                        className="w-8 h-8 rounded-lg grid place-items-center text-white shrink-0"
                        style={{ background: 'var(--rose)' }}
                      >
                        <Music className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium truncate">{item.title}</div>
                      <div className="text-[10px] truncate" style={{ color: 'var(--muted)' }}>
                        {item.artist}
                      </div>
                    </div>
                    <Play className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rose)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Curated Playlist with Make #1 Top, Reorder Up/Down & Delete */}
          <div className="max-h-60 overflow-y-auto space-y-1 no-scrollbar">
            {musicState.playlist.length === 0 ? (
              <div
                className="rounded-2xl p-4 text-center text-xs space-y-2"
                style={{ background: 'var(--surface)', color: 'var(--muted)' }}
              >
                <p>Playlist khali ho gayi hai.</p>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="btn-primary rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Default Songs Wapas Lao
                </button>
              </div>
            ) : (
              musicState.playlist.map((item, idx) => {
                const isActive = idx === musicState.currentIndex;
                const isTop = idx === 0;
                const isLast = idx === musicState.playlist.length - 1;
                return (
                  <div
                    key={item.id}
                    className="w-full flex items-center gap-2 p-1.5 rounded-xl transition-all"
                    style={
                      isActive
                        ? {
                            background:
                              'linear-gradient(100deg, rgba(232,70,124,0.16), rgba(123,92,255,0.14))',
                            color: 'var(--ink)',
                          }
                        : { background: 'transparent', color: 'var(--ink)' }
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onUserPlay();
                        hindiJukebox.playTrackAt(idx);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <span
                        className="w-5 text-[10px] font-semibold font-mono tabular-nums text-center shrink-0"
                        style={{ color: isTop ? 'var(--gold)' : 'var(--muted)' }}
                      >
                        {isTop ? '#1' : `${idx + 1}`}
                      </span>

                      {item.artwork ? (
                        <img
                          src={item.artwork}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <span
                          className="w-8 h-8 rounded-lg grid place-items-center text-white shrink-0"
                          style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
                        >
                          <Music className="w-3.5 h-3.5" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="text-xs font-semibold truncate"
                            style={{ color: isActive ? 'var(--rose)' : 'var(--ink)' }}
                          >
                            {item.title}
                          </span>
                          {isActive && musicState.isPlaying && (
                            <Disc3
                              className="w-3 h-3 shrink-0 animate-spin"
                              style={{ color: 'var(--rose)' }}
                            />
                          )}
                        </div>
                        <div
                          className="text-[10px] truncate flex items-center gap-1"
                          style={{ color: 'var(--muted)' }}
                        >
                          <span className="truncate">{item.artist}</span>
                          {isTop && (
                            <span className="shrink-0 font-semibold" style={{ color: 'var(--gold)' }}>
                              · Top Song
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Track Controls: Pin to #1 Top, Move Up/Down, Delete */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {!isTop && (
                        <button
                          type="button"
                          onClick={() => handleMakeTop(idx, item.title)}
                          aria-label={`Set ${item.title} as #1 top song`}
                          title="Sab se upar (#1) rakho"
                          className="w-6 h-6 rounded-lg grid place-items-center cursor-pointer border-0 transition-colors hover:scale-105"
                          style={{ background: 'var(--surface)', color: 'var(--gold)' }}
                        >
                          <ArrowUpToLine className="w-3 h-3" />
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isTop}
                        onClick={() => handleMove(idx, 'up')}
                        aria-label={`Move ${item.title} up`}
                        title="Upar karo"
                        className="w-6 h-6 rounded-lg grid place-items-center cursor-pointer border-0 transition-opacity disabled:opacity-25 disabled:cursor-not-allowed"
                        style={{ background: 'var(--surface)', color: 'var(--ink)' }}
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => handleMove(idx, 'down')}
                        aria-label={`Move ${item.title} down`}
                        title="Neeche karo"
                        className="w-6 h-6 rounded-lg grid place-items-center cursor-pointer border-0 transition-opacity disabled:opacity-25 disabled:cursor-not-allowed"
                        style={{ background: 'var(--surface)', color: 'var(--ink)' }}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(idx, item.title)}
                        aria-label={`Delete ${item.title}`}
                        title="Song delete karo"
                        className="w-6 h-6 rounded-lg grid place-items-center cursor-pointer border-0 transition-colors hover:scale-105"
                        style={{ background: 'var(--surface)', color: 'var(--rose)' }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer: Reset Defaults & Upload Own MP3 */}
          <div
            className="mt-3 pt-2.5 flex items-center justify-between gap-2"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            <button
              type="button"
              onClick={handleResetDefaults}
              title="Saare default songs wapas lao"
              className="btn-ghost rounded-full px-2.5 py-1.5 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              style={{ color: 'var(--muted)' }}
            >
              <RotateCcw className="w-3 h-3" />
              Reset List
            </button>

            <button
              type="button"
              onClick={() => audioUploadRef.current?.click()}
              className="btn-ghost rounded-full px-3 py-1.5 text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3 h-3" />
              Upload MP3
            </button>
          </div>
        </div>
      )}

      {/* Compact Floating Full-Song Pill with Subtle Progress Line */}
      <div className="paper-card relative overflow-hidden rounded-full pl-2 pr-1.5 py-1.5 flex items-center gap-2.5 max-w-[330px] sm:max-w-[365px]">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full overflow-hidden pointer-events-none"
          style={{ background: 'var(--line)' }}
        >
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--rose), var(--vio))',
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-label="Open songs playlist"
          title="Manage & Play Songs"
          className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 border-0 p-0 cursor-pointer shadow-xs"
          style={{ background: 'linear-gradient(135deg, var(--rose), var(--vio))' }}
        >
          {track?.artwork ? (
            <img
              src={track.artwork}
              alt={track.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${musicState.isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '12s' }}
            />
          ) : (
            <span className="w-full h-full grid place-items-center text-white">
              <Music className="w-4 h-4" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          className="min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
        >
          <div
            className="text-xs font-semibold leading-tight truncate max-w-[130px] sm:max-w-[155px]"
            style={{ color: 'var(--ink)' }}
            title={track?.title || 'Birthday & Sister Mix'}
          >
            {track?.title || 'Birthday & Sister Mix'}
          </div>
          <div
            className="text-[10px] leading-tight truncate max-w-[130px] sm:max-w-[155px] tabular-nums"
            style={{ color: musicState.isPlaying ? 'var(--rose)' : 'var(--muted)' }}
          >
            {musicState.error
              ? 'Tap Upload MP3'
              : track
                ? musicState.isPlaying
                  ? `${formatSongTime(musicState.currentTime)} / ${formatSongTime(totalDuration)} · ${track.artist}`
                  : `Full Song · ${formatSongTime(totalDuration)}`
                : 'Tap to play'}
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous song"
            title="Previous Song"
            className="w-7 h-7 rounded-full grid place-items-center cursor-pointer border-0 transition-transform hover:scale-105 active:scale-95"
            style={{ background: 'var(--surface)', color: 'var(--ink)' }}
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={musicState.isPlaying ? 'Pause song' : 'Play song'}
            title={musicState.isPlaying ? 'Pause' : 'Play'}
            className="btn-primary w-9 h-9 rounded-full grid place-items-center cursor-pointer"
          >
            {musicState.isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next song"
            title="Next Song"
            className="w-7 h-7 rounded-full grid place-items-center cursor-pointer border-0 transition-transform hover:scale-105 active:scale-95"
            style={{ background: 'var(--surface)', color: 'var(--ink)' }}
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label="Browse, reorder, and delete songs"
            title="Playlist Manager (Reorder & Delete)"
            className="w-7 h-7 rounded-full grid place-items-center cursor-pointer border-0 transition-transform hover:scale-105 active:scale-95"
            style={{
              background: drawerOpen ? 'rgba(232,70,124,0.16)' : 'var(--surface)',
              color: drawerOpen ? 'var(--rose)' : 'var(--ink)',
            }}
          >
            <ListMusic className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
