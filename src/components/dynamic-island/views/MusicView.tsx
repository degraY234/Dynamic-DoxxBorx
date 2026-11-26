import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Heart,
  Volume2,
  VolumeX,
  Search,
  Music,
  X,
  Minimize2,
  Loader2,
  Disc3,
  Radio,
} from 'lucide-react';
import { useIslandContext } from '../IslandController';
import { Waveform } from '../../ui/Waveform';
import { MascotBuddy } from '../../ui/MascotBuddy';

interface SongPreset {
  id: string;
  title: string;
  artist: string;
  source: 'stream' | 'youtube' | 'spotify' | 'chiptune';
  providerTag?: 'Spotify' | 'YouTube' | 'SoundCloud' | '8-Bit';
  urlOrId: string;
  art?: string;
  chiptuneIdx?: number;
  durationSec?: number;
}

const UNIFIED_SONG_CATALOG: SongPreset[] = [
  {
    id: '1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    source: 'stream',
    urlOrId: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/19/d6/60/19d660ff-e3a9-8377-15a3-ce4b28e89cac/mzaf_18422426156481158187.plus.aac.p.m4a',
    art: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/6f/bc/e6/6fbce6c4-c38c-72d8-4fd0-66cfff32f679/20UMGIM12176.rgb.jpg/100x100bb.jpg',
    durationSec: 200,
  },
  {
    id: '2',
    title: 'Never Gonna Give You Up',
    artist: 'Rick Astley',
    source: 'stream',
    urlOrId: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/6a/21/ae6a2188-3402-214d-be3e-10473798d770/mzaf_1639432720182834181.plus.aac.p.m4a',
    art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/db/9e/2a/db9e2ae0-cb9f-f2a9-2774-de399dff2580/4099964133639.jpg/100x100bb.jpg',
    durationSec: 213,
  },
  {
    id: '3',
    title: 'Coffee Break - Lo-Fi Chill Cafe',
    artist: 'FM STAR • Lofi Records',
    source: 'stream',
    urlOrId: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/69/69/d0/6969d05d-96e4-3a65-b608-2abcad8f60a6/mzaf_5958289193447409525.plus.aac.p.m4a',
    art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/26/a0/43/26a043d7-151b-32ed-6358-8773de1a1085/4550796537359_cover.jpg/100x100bb.jpg',
    durationSec: 166,
  },
  {
    id: '4',
    title: 'Freestyler (Synthwave Retro Beat)',
    artist: 'Aries Beats',
    source: 'stream',
    urlOrId: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/bc/45/b1/bc45b1ec-8b86-cc6f-a73c-fcb7493a24ba/mzaf_11040802461335981372.plus.aac.p.m4a',
    art: 'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/80/28/cc/8028cca3-8641-0304-f469-3bcdbcc82f33/4050215702370.jpg/100x100bb.jpg',
    durationSec: 252,
  },
  {
    id: '5',
    title: 'Pixel Quest 8-Bit (Synth Engine)',
    artist: 'Chiptune Hero',
    source: 'chiptune',
    urlOrId: 'chiptune-0',
    chiptuneIdx: 0,
    art: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=160&auto=format&fit=crop&q=80',
    durationSec: 144,
  },
  {
    id: '6',
    title: 'Cyber Neon Horizon (8-Bit Synth)',
    artist: 'Vapor Wave 1984',
    source: 'chiptune',
    urlOrId: 'chiptune-1',
    chiptuneIdx: 1,
    art: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=160&auto=format&fit=crop&q=80',
    durationSec: 160,
  },
  {
    id: '7',
    title: 'Arcade Boss Rush (8-Bit Synth)',
    artist: 'Glitch Master',
    source: 'chiptune',
    urlOrId: 'chiptune-3',
    chiptuneIdx: 3,
    art: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=160&auto=format&fit=crop&q=80',
    durationSec: 132,
  },
];

export const MusicView: React.FC = () => {
  const {
    music,
    togglePlayPause,
    skipTrack,
    seekTrack,
    musicVolume,
    setMusicVolume,
    musicSource,
    youtubeVideoId,
    spotifyTrackId,
    loadYouTubeTrack,
    loadSpotifyTrack,
    loadStreamTrack,
    searchAndPlayMusic,
    playChiptuneTrack,
    isExpanded,
    setIsExpanded,
    theme,
    autoPlayMix,
    setAutoPlayMix,
    audio,
  } = useIslandContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [liveResults, setLiveResults] = useState<SongPreset[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  // Multi-source live search (YouTube Music + Spotify/Apple Catalog) with smart relevance ranking
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    const q = searchQuery.trim();
    if (!q || q.includes('http://') || q.includes('https://')) {
      setLiveResults([]);
      setIsSearching(false);
      return;
    }

    let isCancelled = false;
    setIsSearching(true);

    const scoreRelevance = (song: SongPreset, queryStr: string): number => {
      const qLower = queryStr.toLowerCase();
      const words = qLower.split(/\s+/).filter(Boolean);
      const titleLower = (song.title || '').toLowerCase();
      const artistLower = (song.artist || '').toLowerCase();
      const fullText = `${titleLower} ${artistLower}`;

      let score = 0;
      if (titleLower === qLower) score += 100;
      if (titleLower.startsWith(qLower)) score += 60;
      if (titleLower.includes(qLower)) score += 45;
      if (fullText.includes(qLower)) score += 35;

      let matchedWords = 0;
      for (const w of words) {
        if (titleLower.includes(w)) {
          score += 18;
          matchedWords++;
        } else if (artistLower.includes(w)) {
          score += 12;
          matchedWords++;
        }
      }
      if (words.length > 0 && matchedWords === words.length) {
        score += 30;
      }
      // Slight boost for YouTube results when searching long mixes/playlists or specific covers
      if (song.providerTag === 'YouTube') {
        score += 8;
      }
      return score;
    };

    const sanitizeText = (str: string) =>
      (str || '')
        .replace(/\uFFFD/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        // 1. Fast iTunes/Spotify catalog fetch
        const itunesPromise = fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=6`
        )
          .then((r) => r.json())
          .catch(() => ({ results: [] }));

        // 2. Full YouTube search (songs, covers, 2-hour mixes, etc.)
        const ytPromise =
          typeof window !== 'undefined' && (window as any).electronAPI?.searchMultiSource
            ? (window as any).electronAPI.searchMultiSource(q).catch(() => [])
            : Promise.resolve([]);

        // Render iTunes results immediately if they arrive first
        itunesPromise.then((itunesData) => {
          if (isCancelled) return;
          if (Array.isArray(itunesData?.results)) {
            const catalogMapped: SongPreset[] = itunesData.results
              .filter((item: any) => item.trackName)
              .map((item: any, idx: number) => ({
                id: `sp-${item.trackId || idx}`,
                title: sanitizeText(item.trackName || q),
                artist: sanitizeText(item.artistName || 'Artis'),
                source: 'stream',
                providerTag: 'Spotify',
                urlOrId: `${item.artistName} - ${item.trackName}`,
                art: item.artworkUrl100,
                durationSec: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 210,
              }));
            setLiveResults((prev) => {
              const ytOnly = prev.filter((p) => p.id.startsWith('yt-'));
              const merged = [...ytOnly, ...catalogMapped];
              return merged.sort((a, b) => scoreRelevance(b, q) - scoreRelevance(a, q));
            });
          }
        });

        const [itunesData, ytItems] = await Promise.all([itunesPromise, ytPromise]);
        if (isCancelled) return;

        const catalogMapped: SongPreset[] = Array.isArray(itunesData?.results)
          ? itunesData.results
              .filter((item: any) => item.trackName)
              .map((item: any, idx: number) => ({
                id: `sp-${item.trackId || idx}`,
                title: sanitizeText(item.trackName || q),
                artist: sanitizeText(item.artistName || 'Artis'),
                source: 'stream',
                providerTag: 'Spotify',
                urlOrId: `${item.artistName} - ${item.trackName}`,
                art: item.artworkUrl100,
                durationSec: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 210,
              }))
          : [];

        const ytMapped: SongPreset[] = Array.isArray(ytItems)
          ? ytItems.map((item: any) => ({
              ...item,
              title: sanitizeText(item.title),
              artist: sanitizeText(item.artist),
            }))
          : [];

        const all = [...ytMapped, ...catalogMapped].sort(
          (a, b) => scoreRelevance(b, q) - scoreRelevance(a, q)
        );
        setLiveResults(all);
      } catch {
        if (!isCancelled) setLiveResults([]);
      } finally {
        if (!isCancelled) setIsSearching(false);
      }
    }, 220);

    return () => {
      isCancelled = true;
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  const formatTime = (seconds: number) => {
    const total = Math.max(0, Math.floor(seconds || 0));
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressRatio = music.duration > 0 ? music.currentTime / music.duration : 0;

  // Filter song presets based on search query
  const filteredCatalog = UNIFIED_SONG_CATALOG.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const combinedResults = searchQuery.trim()
    ? [...liveResults, ...filteredCatalog]
    : UNIFIED_SONG_CATALOG;

  // Play a song from the unified catalog or live search
  const handleSelectSong = (song: SongPreset) => {
    if (song.source === 'stream') {
      loadStreamTrack(song.urlOrId, song.title, song.artist, song.art, song.durationSec);
    } else if (song.source === 'youtube') {
      loadYouTubeTrack(song.urlOrId, song.title, song.artist);
    } else if (song.source === 'spotify') {
      loadSpotifyTrack(song.urlOrId, song.title);
    } else {
      playChiptuneTrack(song.chiptuneIdx ?? 0);
    }
    setSearchQuery('');
    setShowSearchDropdown(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const trimmed = searchQuery.trim();

    // Check if user pasted Spotify URL/URI
    if (trimmed.includes('spotify.com')) {
      loadSpotifyTrack(trimmed, 'Custom Spotify Track');
      setSearchQuery('');
      setShowSearchDropdown(false);
      return;
    }

    // Check if user pasted YouTube URL
    if (trimmed.includes('youtube.com') || trimmed.includes('youtu.be')) {
      loadYouTubeTrack(trimmed, 'Custom YouTube Audio', 'Streaming Online');
      setSearchQuery('');
      setShowSearchDropdown(false);
      return;
    }

    // Check if user already has live results or catalog match
    if (combinedResults.length > 0) {
      handleSelectSong(combinedResults[0]);
    } else {
      // Direct live online audio search & stream
      searchAndPlayMusic(trimmed);
      setSearchQuery('');
      setShowSearchDropdown(false);
    }
  };

  // ==========================================
  // 1. COMPACT VIEW (COLLAPSED PILL)
  // ==========================================
  if (!isExpanded) {
    return (
      <div className="relative flex items-center justify-between w-full h-full px-3.5 select-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-transparent to-cyan-500/10 pointer-events-none" />
        <div className="relative z-10 flex items-center gap-2 min-w-0">
          {music.albumArt ? (
            <img
              src={music.albumArt}
              alt={music.title}
              className={`w-5 h-5 rounded-full object-cover border border-pink-400/50 shadow-[0_0_8px_rgba(236,72,153,0.5)] ${
                music.isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '6s' }}
            />
          ) : music.isPlaying ? (
            <Disc3 className="w-4 h-4 text-pink-400 animate-spin" />
          ) : (
            <Music className="w-3.5 h-3.5 text-neutral-400" />
          )}
          <span
            className={`text-[11px] truncate max-w-[115px] font-semibold ${
              isPixel ? 'font-pixel text-[8px] text-cyan-300' : 'text-white'
            }`}
          >
            {music.title || 'Dynamic Music'}
          </span>
        </div>
        <div className="relative z-10 flex items-center gap-1.5">
          <Waveform
            isPlaying={music.isPlaying}
            color={
              musicSource === 'youtube'
                ? '#ef4444'
                : musicSource === 'spotify'
                ? '#10b981'
                : isPixel
                ? '#ec4899'
                : '#38bdf8'
            }
            barCount={4}
            isPixel={isPixel}
          />
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. EXPANDED VIEW (UNIFIED CLEAN PLAYER)
  // ==========================================
  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between p-3.5 px-4 text-white select-none overflow-hidden ${
        isPixel ? 'font-pixel' : ''
      }`}
    >
      {/* Dynamic Ambient Backglow behind player */}
      <div className="absolute -top-12 -left-10 w-40 h-40 rounded-full bg-pink-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-10 w-40 h-40 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      {music.albumArt && (
        <div
          className="absolute inset-0 opacity-[0.12] blur-2xl scale-125 pointer-events-none transition-all duration-700"
          style={{
            backgroundImage: `url(${music.albumArt})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}
      {/* Hidden YouTube stream player iframe */}
      {musicSource === 'youtube' && (
        <iframe
          id="youtube-island-player"
          src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&enablejsapi=1`}
          title="YouTube Player"
          className="absolute -top-[9999px] -left-[9999px] w-1 h-1 opacity-0 pointer-events-none"
          allow="autoplay; encrypted-media"
        />
      )}

      {/* ====================================================
          TOP ROW: [Unified Multi-Source Search Bar] [Auto-Mix Toggle] [Minimize]
          ==================================================== */}
      <div className="relative z-30 flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        {/* Unified Search Input (YouTube, Spotify & SoundCloud in 1) */}
        <div className="relative flex-1">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="absolute left-2.5 w-3 h-3 text-cyan-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSearchDropdown(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              placeholder="Cari lagu (YouTube / Spotify / SoundCloud) atau paste link..."
              className="w-full bg-[#090910] hover:bg-[#0e0e18] focus:bg-[#05050a] border border-white/20 focus:border-cyan-400 pl-7 pr-7 py-1.5 text-[9px] text-white rounded-xl outline-none transition-all placeholder:text-neutral-400 shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-neutral-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </form>

          {/* Search Dropdown / Multi-Source Results Panel */}
          <AnimatePresence>
            {showSearchDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 2 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute top-full left-0 right-0 mt-1 z-50 max-h-44 overflow-y-auto rounded-xl bg-[#0b0b14] border-2 border-cyan-500/40 shadow-[0_20px_50px_rgba(0,0,0,1)] p-1.5 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between px-2 py-0.5 text-[8px] text-neutral-400 uppercase font-semibold">
                  <span className="flex items-center gap-1">
                    {isSearching ? (
                      <>
                        <Loader2 className="w-2.5 h-2.5 animate-spin text-cyan-400" />
                        <span>Mencari di YouTube & Spotify...</span>
                      </>
                    ) : (
                      <span>YouTube • Spotify • SoundCloud Full Audio</span>
                    )}
                  </span>
                  <button
                    onClick={() => setShowSearchDropdown(false)}
                    className="hover:text-white"
                  >
                    Tutup
                  </button>
                </div>

                {combinedResults.length > 0 ? (
                  combinedResults.map((song) => (
                    <button
                      key={song.id}
                      onClick={() => handleSelectSong(song)}
                      className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 text-left transition-all group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {song.art ? (
                          <img
                            src={song.art}
                            alt={song.title}
                            className="w-6 h-6 rounded object-cover shrink-0 border border-white/10"
                          />
                        ) : (
                          <span className="text-xs">🎵</span>
                        )}
                        <div className="min-w-0">
                          <p className="text-[10px] text-white font-medium truncate group-hover:text-cyan-300">
                            {song.title}
                          </p>
                          <p className="text-[8px] text-neutral-400 truncate flex items-center gap-1">
                            <span>{song.artist}</span>
                            <span>•</span>
                            {song.durationSec ? <span>{formatTime(song.durationSec)} •</span> : null}
                            <span
                              className={
                                song.providerTag === 'Spotify'
                                  ? 'text-emerald-400 font-semibold'
                                  : song.providerTag === 'YouTube'
                                  ? 'text-red-400 font-semibold'
                                  : 'text-cyan-300 font-semibold'
                              }
                            >
                              {song.providerTag || (song.source === 'chiptune' ? '8-Bit Synth' : 'YT / Spotify')}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] text-emerald-400 group-hover:text-white shrink-0 font-semibold">
                        Play ▶
                      </span>
                    </button>
                  ))
                ) : (
                  <button
                    onClick={handleSearchSubmit}
                    className="w-full text-left px-2 py-1.5 text-[9px] text-cyan-300 hover:bg-white/10 rounded-lg"
                  >
                    Putar langsung lagu: "{searchQuery}" ▶
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Auto-Play Mix Radio Toggle Badge */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            audio.playPixelClick();
            setAutoPlayMix(!autoPlayMix);
          }}
          title={
            autoPlayMix
              ? 'Auto-Play Mix Aktif: Otomatis lanjut ke lagu lain seperti YouTube Mix'
              : 'Auto-Play Mix Nonaktif: Ulang lagu saat selesai'
          }
          className={`px-2 py-1.5 rounded-xl border text-[8px] font-bold flex items-center gap-1 transition-all shrink-0 ${
            autoPlayMix
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
              : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
          }`}
        >
          <Radio className={`w-3 h-3 ${autoPlayMix ? 'text-emerald-400 animate-pulse' : ''}`} />
          <span className="hidden sm:inline">{autoPlayMix ? 'MIX ON' : 'LOOP'}</span>
        </button>

        {/* Minimize Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            audio.playPixelClick();
            setIsExpanded(false);
          }}
          title="Kecilkan ke Pill Island (Klik kanan Island untuk Pengaturan)"
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-amber-400 transition-all shrink-0"
        >
          <Minimize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ====================================================
          MIDDLE ROW: [Cute Animated Mascot 🐱] + [Album Art + Track Info & Waveform]
          ==================================================== */}
      <div className="relative z-10 flex items-center justify-between gap-3 my-auto py-1 px-2.5 rounded-2xl bg-[#11111c] border border-white/15 shadow-inner">
        {/* Cute Headbanging / Sleeping Mascot Buddy */}
        <div className="shrink-0">
          <MascotBuddy
            isPlaying={music.isPlaying}
            onInteract={() => audio.playPixelCoin()}
            isPixel={isPixel}
          />
        </div>

        {/* Album Art Thumbnail with Neon Glow */}
        {music.title && music.albumArt && (
          <div className="relative shrink-0 hidden sm:block">
            <img
              src={music.albumArt}
              alt={music.title}
              className={`w-11 h-11 rounded-xl object-cover border border-white/20 shadow-[0_4px_15px_rgba(236,72,153,0.35)] transition-transform duration-500 ${
                music.isPlaying ? 'scale-105' : 'scale-95 opacity-80'
              }`}
            />
            {music.isPlaying && (
              <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-black animate-pulse" />
            )}
          </div>
        )}

        {/* Track Title, Artist, & Status */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {music.title ? (
            <>
              <div className="flex items-center gap-1.5">
                <h4
                  className={`leading-snug truncate tracking-tight text-white font-bold drop-shadow-sm ${
                    isPixel ? 'text-[11px] text-pink-400' : 'text-sm'
                  }`}
                >
                  {music.title}
                </h4>
              </div>

              <p
                className={`truncate ${
                  isPixel
                    ? 'text-[8px] text-cyan-300 mt-0.5'
                    : 'text-xs text-neutral-300 mt-0.5 font-medium'
                }`}
              >
                {music.artist || 'Artis Musik'}
              </p>

              <div className="mt-1.5 flex items-center gap-1.5 text-[8px] text-neutral-400">
                <span
                  className={`px-2 py-0.5 rounded-full border flex items-center gap-1.5 font-mono text-[7px] tracking-wider uppercase shadow-sm ${
                    music.isLoadingAudio
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : music.isPlaying
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                      : 'bg-neutral-800/80 text-neutral-400 border-neutral-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      music.isLoadingAudio
                        ? 'bg-amber-400 animate-bounce'
                        : music.isPlaying
                        ? 'bg-emerald-400 animate-ping'
                        : 'bg-neutral-500'
                    }`}
                  />
                  {music.isLoadingAudio
                    ? 'LOADING FULL TRACK...'
                    : music.isPlaying
                    ? musicSource === 'stream'
                      ? 'HI-FI FULL AUDIO'
                      : musicSource === 'youtube'
                      ? 'YOUTUBE STREAM'
                      : musicSource === 'spotify'
                      ? 'SPOTIFY WEB'
                      : '8-BIT SYNTH'
                    : 'PAUSED / STANDBY'}
                </span>
              </div>
            </>
          ) : (
            // Clean empty state with logo musik
            <div className="flex items-center gap-2.5 text-neutral-400 py-1">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500/20 to-cyan-500/20 border border-white/15 flex items-center justify-center text-pink-400 shadow-inner">
                <Music className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-neutral-200 font-semibold">
                  Siap Memutar Musik
                </p>
                <p className="text-[8px] text-neutral-400 mt-0.5">
                  Cari lagu di atas atau klik Play ▶
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Live animated waveform */}
        <div className="shrink-0 flex items-center pl-1">
          <Waveform
            isPlaying={music.isPlaying}
            color={
              musicSource === 'youtube'
                ? '#ef4444'
                : musicSource === 'spotify'
                ? '#10b981'
                : isPixel
                ? '#ec4899'
                : '#38bdf8'
            }
            barCount={5}
            isPixel={isPixel}
          />
        </div>
      </div>

      {/* Spotify Embedded player if in Spotify mode */}
      {musicSource === 'spotify' && (
        <div className="w-full my-0.5 rounded overflow-hidden">
          <iframe
            src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator&theme=0`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="rounded-lg"
          />
        </div>
      )}

      {/* ====================================================
          PROGRESS BAR
          ==================================================== */}
      {musicSource !== 'spotify' && (
        <div className="relative z-10 flex flex-col gap-1 my-0.5">
          <div
            className="relative w-full h-2 bg-neutral-900/90 border border-white/10 rounded-full cursor-pointer overflow-hidden shadow-inner group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const newRatio = Math.max(0, Math.min(1, clickX / rect.width));
              seekTrack(newRatio);
            }}
          >
            <motion.div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-cyan-400 via-pink-500 to-amber-400 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.6)]"
              style={{ width: `${progressRatio * 100}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          <div className="flex justify-between items-center text-[8px] font-mono text-neutral-400 px-0.5">
            <span className="text-cyan-300 font-semibold">{formatTime(music.currentTime)}</span>
            <span className="tracking-wider text-[7px] text-neutral-300">
              {music.isLoadingAudio
                ? '⏳ MEMUAT LAGU FULL (0:00)...'
                : music.isPlaying
                ? '▶ PLAYING FULL TRACK'
                : '⏸ PAUSED'}
            </span>
            <span className="text-pink-300 font-semibold">-{formatTime(Math.max(0, music.duration - music.currentTime))}</span>
          </div>
        </div>
      )}

      {/* ====================================================
          BOTTOM ROW: Controls & Volume
          ==================================================== */}
      <div className="relative z-10 flex items-center justify-between gap-3 pt-1.5 border-t border-white/10">
        <button
          onClick={() => {
            audio.playPixelCoin();
            setIsLiked(!isLiked);
          }}
          className={`p-1.5 rounded-lg transition-all ${
            isLiked
              ? 'bg-pink-500/20 text-pink-400 border border-pink-500/40'
              : 'bg-white/5 text-neutral-400 hover:text-pink-400 hover:bg-white/10'
          }`}
          title="Sukai Lagu"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-all ${
              isLiked ? 'fill-pink-500 text-pink-500 scale-110' : ''
            }`}
          />
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => skipTrack('prev')}
            className="text-neutral-300 hover:text-cyan-300 hover:bg-white/10 rounded-lg transition-all p-1.5 active:scale-90"
            title="Lagu Sebelumnya"
          >
            <SkipBack className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            onClick={togglePlayPause}
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
              music.isPlaying
                ? 'bg-gradient-to-tr from-pink-500 to-cyan-400 text-black shadow-[0_0_18px_rgba(236,72,153,0.55)]'
                : 'bg-white text-black hover:bg-cyan-300 shadow-[0_0_12px_rgba(255,255,255,0.3)]'
            }`}
            title={music.isPlaying ? 'Jeda (Pause)' : 'Putar (Play)'}
          >
            {music.isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={() => skipTrack('next')}
            className="text-neutral-300 hover:text-cyan-300 hover:bg-white/10 rounded-lg transition-all p-1.5 active:scale-90"
            title="Lagu Berikutnya"
          >
            <SkipForward className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-lg border border-white/10">
          <button
            onClick={() => {
              audio.playPixelClick();
              setMusicVolume(musicVolume > 0 ? 0 : 0.6);
            }}
            className="text-neutral-400 hover:text-white"
            title="Volume"
          >
            {musicVolume === 0 ? (
              <VolumeX className="w-3 h-3 text-red-400" />
            ) : (
              <Volume2 className="w-3 h-3 text-cyan-400" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVolume}
            onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
            className="w-14 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
            title="Volume Slider"
          />
        </div>
      </div>
    </div>
  );
};
