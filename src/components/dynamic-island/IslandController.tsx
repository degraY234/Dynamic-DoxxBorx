import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  IslandContextType,
  IslandMode,
  SpringConfig,
  MusicTrack,
  MixQueueItem,
  CallState,
  TimerState,
  BatteryState,
  AirDropState,
  NotificationState,
  ThemeStyle,
  CatVariant,
  WallpaperStyle,
  DisplayMode,
} from '../../types/island';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';

const IslandContext = createContext<IslandContextType | undefined>(undefined);

const INITIAL_SPRING: SpringConfig = {
  stiffness: 440,
  damping: 28,
  mass: 0.85,
};

const DEFAULT_FALLBACK_ART =
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=160&auto=format&fit=crop&q=80';

const STARTER_YOUTUBE_SEEDS: MixQueueItem[] = [
  {
    url: 'https://www.youtube.com/watch?v=kPa7bsKwL-c',
    videoId: 'kPa7bsKwL-c',
    title: 'Die With A Smile',
    artist: 'Lady Gaga & Bruno Mars',
    art: 'https://i.ytimg.com/vi/kPa7bsKwL-c/mqdefault.jpg',
    duration: 253,
  },
  {
    url: 'https://www.youtube.com/watch?v=4NRXx6U8ABQ',
    videoId: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    art: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/mqdefault.jpg',
    duration: 200,
  },
  {
    url: 'https://www.youtube.com/watch?v=hT_nvWreIhg',
    videoId: 'hT_nvWreIhg',
    title: 'Counting Stars',
    artist: 'OneRepublic',
    art: 'https://i.ytimg.com/vi/hT_nvWreIhg/mqdefault.jpg',
    duration: 284,
  },
  {
    url: 'https://www.youtube.com/watch?v=09R8_2nJtjg',
    videoId: '09R8_2nJtjg',
    title: 'Sugar',
    artist: 'Maroon 5',
    art: 'https://i.ytimg.com/vi/09R8_2nJtjg/mqdefault.jpg',
    duration: 302,
  },
];

function extractYouTubeId(input?: string): string | undefined {
  if (!input) return undefined;
  const s = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m1 = s.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (m1) return m1[1];
  const m2 = s.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (m2) return m2[1];
  const m3 = s.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (m3) return m3[1];
  return undefined;
}

function normalizePrimaryArtist(rawArtist: string, rawTitle?: string): string {
  let base = (rawArtist || '').trim();
  // If rawTitle has "Artist - Title" and rawArtist looks generic or like a label, extract artist from title
  if (rawTitle && rawTitle.includes(' - ')) {
    const titleArtist = rawTitle.split(' - ')[0].trim();
    if (
      titleArtist &&
      titleArtist.length <= 40 &&
      (!base ||
        /youtube|online|live audio|spotify|records|vevo|entertainment|channel|ramen/i.test(base))
    ) {
      base = titleArtist;
    }
  }
  return base
    .toLowerCase()
    .replace(/\s*-\s*topic$/i, '')
    .split(/\s*(?:,|&|\bfeat\.?\b|\bft\.?\b|\bx\b|\bwith\b|•|\/)\s*/i)[0]
    .replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff]+/g, ' ')
    .trim();
}

function normalizeCoreSongTitle(rawTitle: string, rawArtist?: string): string {
  let t = (rawTitle || '').toLowerCase();
  // Cut pipe clauses like "Song Name | Movie | Official Video"
  if (t.includes('|')) {
    t = t.split('|')[0];
  }
  // Remove bracketed/parenthetical suffixes (Official Video, Lyrics, Remix, Stripped, BPM, Live, Sub Indo, etc.)
  t = t
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/【[^】]*】/g, ' ')
    .replace(/《([^》]*)》/g, ' $1 ');

  // If title is "Artist - Song Title", strip artist prefix
  if (t.includes(' - ')) {
    const parts = t.split(' - ').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const pArtist = normalizePrimaryArtist(rawArtist || '');
      const firstNorm = parts[0].replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff]+/g, ' ').trim();
      if (!pArtist || firstNorm.includes(pArtist) || pArtist.includes(firstNorm) || parts[0].length < 32) {
        t = parts.slice(1).join(' ');
      }
    }
  } else if (t.includes(': ')) {
    const parts = t.split(': ').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2 && parts[0].length < 28) {
      t = parts.slice(1).join(' ');
    }
  }

  // Strip trailing noise keywords
  t = t
    .replace(
      /\b(official\s+music\s+video|official\s+video|official\s+audio|official\s+lyric\s+video|lyric\s+video|lyrics|audio|full\s+video|mv|m\/v|hd|hq|4k|remastered|remaster|visualizer|stripped\s+down|live\s+session)\b/gi,
      ' '
    )
    .replace(/\b(feat\.?|ft\.?)\s+.*$/i, ' ')
    .replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return t || (rawTitle || '').toLowerCase().trim();
}

function getTrackFingerprints(item: {
  url?: string;
  videoId?: string;
  title: string;
  artist: string;
}): string[] {
  const keys: string[] = [];
  const vid = item.videoId || extractYouTubeId(item.url);
  if (vid) keys.push(`vid:${vid}`);
  if (item.url) keys.push(`url:${item.url.trim().toLowerCase()}`);

  const pArtist = normalizePrimaryArtist(item.artist, item.title);
  const cTitle = normalizeCoreSongTitle(item.title, item.artist);
  if (pArtist && cTitle) {
    keys.push(`pair:${pArtist}::${cTitle}`);
  }
  if (cTitle && cTitle.length >= 5) {
    keys.push(`core:${cTitle}`);
  }
  return keys;
}

export const IslandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<IslandMode>('music');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [springConfig, setSpringConfig] = useState<SpringConfig>(INITIAL_SPRING);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeStyle>('pixel-arcade');
  const [catVariant, setCatVariant] = useState<CatVariant>('cyber-neko');
  const [autoPlayMix, setAutoPlayMix] = useState<boolean>(true);
  const [contextMenuOpen, setContextMenuOpen] = useState<boolean>(false);
  const [wallpaper, setWallpaper] = useState<WallpaperStyle>('pixel-grid');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('desktop-hud');
  const [deviceFrame, setDeviceFrame] = useState<boolean>(false);
  const [crtScanlines, setCrtScanlines] = useState<boolean>(true);
  const [musicVolume, setMusicVolumeState] = useState<number>(0.6);
  const [musicSource, setMusicSourceState] = useState<'youtube' | 'spotify' | 'stream'>('stream');
  const [youtubeVideoId] = useState<string>('jfKfPfyJRdk');
  const [spotifyTrackId, setSpotifyTrackId] = useState<string>('4cOdK2wGLETKBW3PvgPWqT');
  const [mixQueue, setMixQueue] = useState<MixQueueItem[]>([]);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeLoadTokenRef = useRef<number>(0);
  const isSwitchingTrackRef = useRef<boolean>(false);
  const skipDebounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoPlayMixRef = useRef<boolean>(true);
  const musicVolumeRef = useRef<number>(0.6);

  // Strict session-wide never-repeat tracking + ordered Back/Next history
  const playedFingerprintsRef = useRef<Set<string>>(new Set());
  const mixQueueRef = useRef<MixQueueItem[]>([]);
  const historyStackRef = useRef<MixQueueItem[]>([]);
  const historyCursorRef = useRef<number>(-1);
  const currentTrackRef = useRef<MixQueueItem | null>(null);
  const pendingMixFetchRef = useRef<Promise<MixQueueItem[]> | null>(null);
  const consecutiveFailCountRef = useRef<number>(0);

  useEffect(() => {
    autoPlayMixRef.current = autoPlayMix;
  }, [autoPlayMix]);

  useEffect(() => {
    musicVolumeRef.current = musicVolume;
  }, [musicVolume]);

  const audio = useAudioFeedback(soundEnabled);

  const syncMixQueueState = useCallback((nextQueue: MixQueueItem[]) => {
    mixQueueRef.current = nextQueue;
    setMixQueue(nextQueue);
  }, []);

  const isTrackAlreadyPlayed = useCallback((candidate: MixQueueItem): boolean => {
    const keys = getTrackFingerprints(candidate);
    return keys.some((k) => playedFingerprintsRef.current.has(k));
  }, []);

  const markTrackPlayed = useCallback((track: MixQueueItem) => {
    const keys = getTrackFingerprints(track);
    for (const k of keys) {
      playedFingerprintsRef.current.add(k);
    }
  }, []);

  // Build diverse YouTube Mix order: deduplicate, cap seed artist, and prevent consecutive same-artist tracks
  const buildDiverseMixOrder = useCallback(
    (rawCandidates: MixQueueItem[], seedArtist: string, existingQueue: MixQueueItem[] = []): MixQueueItem[] => {
      const seedPrimary = normalizePrimaryArtist(seedArtist);
      const localSeen = new Set<string>();

      for (const existing of existingQueue) {
        for (const k of getTrackFingerprints(existing)) {
          localSeen.add(k);
        }
      }

      const artistCounts = new Map<string, number>();
      const validPool: Array<{ item: MixQueueItem; primaryArtist: string }> = [];

      for (const item of rawCandidates) {
        if (!item.title) continue;
        if (isTrackAlreadyPlayed(item)) continue;

        const keys = getTrackFingerprints(item);
        if (keys.some((k) => localSeen.has(k))) continue;

        const pArtist = normalizePrimaryArtist(item.artist, item.title);
        const countForArtist = artistCounts.get(pArtist) || 0;

        // Like YouTube Mix: allow at most 2 tracks from the seed artist and max 2 from any single artist per batch
        const maxAllowed = pArtist && pArtist === seedPrimary ? 2 : 2;
        if (pArtist && countForArtist >= maxAllowed) continue;

        for (const k of keys) localSeen.add(k);
        if (pArtist) artistCounts.set(pArtist, countForArtist + 1);
        validPool.push({ item, primaryArtist: pArtist });
      }

      // Interleave so no two adjacent songs share the same artist, and the very first Mix song is a DIFFERENT artist from seed
      const result: MixQueueItem[] = [];
      const remaining = [...validPool];
      let lastArtist =
        existingQueue.length > 0
          ? normalizePrimaryArtist(
              existingQueue[existingQueue.length - 1].artist,
              existingQueue[existingQueue.length - 1].title
            )
          : seedPrimary;

      while (remaining.length > 0) {
        let pickIdx = remaining.findIndex(
          (entry) => !entry.primaryArtist || entry.primaryArtist !== lastArtist
        );
        if (pickIdx === -1) {
          pickIdx = 0;
        }
        const [picked] = remaining.splice(pickIdx, 1);
        result.push(picked.item);
        lastArtist = picked.primaryArtist;
      }

      return result;
    },
    [isTrackAlreadyPlayed]
  );

  // Fetch genuine YouTube Radio Mix (`RD<videoId>`) via Electron, with multi-artist genre fallback for web mode
  const fetchMixRecommendations = useCallback(
    async (seed: MixQueueItem, replaceQueue: boolean): Promise<MixQueueItem[]> => {
      const fetchTask = (async (): Promise<MixQueueItem[]> => {
        let fetched: MixQueueItem[] = [];

        // 1. Primary: Real YouTube Radio Mix (`RD<videoId>`) via yt-dlp in Electron
        if (typeof window !== 'undefined' && (window as any).electronAPI?.getYouTubeMix) {
          try {
            const ytMix = await (window as any).electronAPI.getYouTubeMix({
              videoId: seed.videoId || extractYouTubeId(seed.url),
              url: seed.url,
              title: seed.title,
              artist: seed.artist,
            });
            if (Array.isArray(ytMix) && ytMix.length > 0) {
              fetched = ytMix.map((m: any) => ({
                url: m.url || `https://www.youtube.com/watch?v=${m.videoId}`,
                videoId: m.videoId || extractYouTubeId(m.url),
                title: m.title,
                artist: m.artist || 'YouTube Music',
                art:
                  m.art ||
                  (m.videoId ? `https://i.ytimg.com/vi/${m.videoId}/mqdefault.jpg` : DEFAULT_FALLBACK_ART),
                duration: m.duration || 210,
              }));
            }
          } catch {}
        }

        // 2. Fallback (Web mode or if RD playlist was unavailable): Genre-based multi-artist discovery (NEVER single-artist spam!)
        if (fetched.length < 4) {
          try {
            const seedLookup = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(
                `${seed.artist} ${seed.title}`.trim()
              )}&media=music&entity=song&limit=3`
            ).then((r) => r.json());
            const genre = seedLookup?.results?.[0]?.primaryGenreName || 'Pop';
            const genreRes = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(
                `${genre} hits`
              )}&media=music&entity=song&limit=35`
            ).then((r) => r.json());

            if (Array.isArray(genreRes?.results)) {
              const webCandidates: MixQueueItem[] = genreRes.results
                .filter((r: any) => r.trackName && r.artistName)
                .map((r: any) => ({
                  url:
                    typeof window !== 'undefined' && (window as any).electronAPI?.getFullAudioUrl
                      ? `${r.artistName} - ${r.trackName}`
                      : r.previewUrl || `${r.artistName} - ${r.trackName}`,
                  title: r.trackName,
                  artist: r.artistName,
                  art: r.artworkUrl100 || DEFAULT_FALLBACK_ART,
                  duration: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 210,
                }));
              fetched = [...fetched, ...webCandidates];
            }
          } catch {}
        }

        const baseQueue = replaceQueue
          ? []
          : mixQueueRef.current.filter((item) => !isTrackAlreadyPlayed(item));
        const diverseAdditions = buildDiverseMixOrder(fetched, seed.artist, baseQueue);
        const updatedQueue = [...baseQueue, ...diverseAdditions];
        syncMixQueueState(updatedQueue);
        return updatedQueue;
      })();

      pendingMixFetchRef.current = fetchTask;
      try {
        return await fetchTask;
      } finally {
        if (pendingMixFetchRef.current === fetchTask) {
          pendingMixFetchRef.current = null;
        }
      }
    },
    [buildDiverseMixOrder, isTrackAlreadyPlayed, syncMixQueueState]
  );

  // Sync mode triggers from Electron native system tray
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).electronAPI?.onTriggerMode) {
      (window as any).electronAPI.onTriggerMode((targetMode: IslandMode) => {
        if (targetMode === 'idle') {
          setModeState('idle');
          setIsExpanded(false);
        } else {
          setModeState(targetMode);
          setIsExpanded(true);
        }
      });
    }
  }, []);

  const [music, setMusic] = useState<MusicTrack>({
    id: '',
    title: '',
    artist: '',
    album: '',
    albumArt: '',
    duration: 0,
    currentTime: 0,
    isPlaying: false,
  });

  // Call state
  const [call, setCall] = useState<CallState>({
    callerName: 'Alex Rivera (Boss)',
    callerNumber: 'LVL 99 ARCHMAGE',
    callerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80',
    status: 'incoming',
    durationSeconds: 0,
    isMuted: false,
    isSpeaker: false,
  });

  // Timer state
  const [timer, setTimer] = useState<TimerState>({
    initialSeconds: 300,
    remainingSeconds: 284,
    isRunning: true,
    label: 'STAGE TIME',
  });

  // Battery state
  const [battery, setBattery] = useState<BatteryState>({
    level: 84,
    isCharging: true,
    deviceName: 'CYBER LAPTOP PRO',
    deviceType: 'macbook',
  });

  // AirDrop state
  const [airdrop, setAirdrop] = useState<AirDropState>({
    senderName: 'Sarah Jenkins',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
    fileName: 'pixel_sword_loot.zip',
    fileSize: '16.4 MB',
    fileType: 'archive',
    progress: 42,
    status: 'transferring',
  });

  // Notification state
  const [notification, setNotification] = useState<NotificationState>({
    id: '1',
    title: 'ACHIEVEMENT UNLOCKED',
    message: '+500 EXP: Dynamic Groove',
    iconType: 'success',
    accentColor: '#10B981',
  });

  const notificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceMixNextRef = useRef<(fromEnded?: boolean) => void>(() => {});

  // Initialize HTML5 Audio Stream Element with strict race-condition guards
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audioEl = new Audio();
    audioEl.volume = 0.6;
    audioEl.loop = false;
    audioEl.preload = 'auto';

    const onTimeUpdate = () => {
      if (isSwitchingTrackRef.current) return;
      const curTime = Math.floor(audioEl.currentTime || 0);
      const dur =
        Number.isFinite(audioEl.duration) && audioEl.duration > 0
          ? Math.floor(audioEl.duration)
          : 0;
      setMusic((prev) => {
        const nextDur = dur > 0 ? dur : prev.duration || 200;
        if (prev.currentTime === curTime && prev.duration === nextDur) return prev;
        return {
          ...prev,
          currentTime: curTime,
          duration: nextDur,
        };
      });
    };

    const onPlay = () => {
      isSwitchingTrackRef.current = false;
      consecutiveFailCountRef.current = 0;
      setMusic((prev) => ({ ...prev, isPlaying: true, isLoadingAudio: false }));

      // Prefetch the upcoming #1 Mix track stream URL into RAM after 2s of stable playback so Next/Mix is instant
      if (prefetchTimerRef.current) clearTimeout(prefetchTimerRef.current);
      prefetchTimerRef.current = setTimeout(() => {
        const nextUp = mixQueueRef.current.find((item) => !isTrackAlreadyPlayed(item));
        if (nextUp && (window as any).electronAPI?.prefetchAudioUrl) {
          const isDirectCustomUrl =
            (nextUp.url.startsWith('http://') || nextUp.url.startsWith('https://')) &&
            !nextUp.url.includes('itunes.apple.com');
          const query = isDirectCustomUrl ? nextUp.url : `${nextUp.artist} ${nextUp.title}`.trim();
          (window as any).electronAPI.prefetchAudioUrl(query).catch(() => {});
        }
      }, 2200);
    };

    const onPause = () => {
      // Ignore transient pause events triggered programmatically while switching/skipping tracks
      if (isSwitchingTrackRef.current) return;
      if (audioEl.ended) return;
      setMusic((prev) => ({ ...prev, isPlaying: false }));
    };

    const onLoadedMetadata = () => {
      if (isSwitchingTrackRef.current) return;
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        setMusic((prev) => ({
          ...prev,
          duration: Math.floor(audioEl.duration),
          isLoadingAudio: false,
        }));
      }
    };

    const onEnded = () => {
      if (isSwitchingTrackRef.current) return;
      if (!autoPlayMixRef.current) {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
        return;
      }
      advanceMixNextRef.current(true);
    };

    audioEl.addEventListener('timeupdate', onTimeUpdate);
    audioEl.addEventListener('play', onPlay);
    audioEl.addEventListener('pause', onPause);
    audioEl.addEventListener('loadedmetadata', onLoadedMetadata);
    audioEl.addEventListener('ended', onEnded);
    htmlAudioRef.current = audioEl;

    return () => {
      if (skipDebounceTimerRef.current) clearTimeout(skipDebounceTimerRef.current);
      if (prefetchTimerRef.current) clearTimeout(prefetchTimerRef.current);
      audioEl.pause();
      audioEl.removeEventListener('timeupdate', onTimeUpdate);
      audioEl.removeEventListener('play', onPlay);
      audioEl.removeEventListener('pause', onPause);
      audioEl.removeEventListener('loadedmetadata', onLoadedMetadata);
      audioEl.removeEventListener('ended', onEnded);
    };
  }, [isTrackAlreadyPlayed]);

  // Real Laptop Battery Sync
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any)
        .getBattery()
        .then((bm: any) => {
          const updateBattery = () => {
            setBattery((prev) => ({
              ...prev,
              level: Math.round(bm.level * 100),
              isCharging: bm.charging,
              deviceName: 'LAPTOP DASHBOARD',
            }));
          };
          updateBattery();
          bm.addEventListener('levelchange', updateBattery);
          bm.addEventListener('chargingchange', updateBattery);
        })
        .catch(() => {});
    }
  }, []);

  const setMode = useCallback(
    (newMode: IslandMode) => {
      if (newMode !== mode) {
        audio.playPixelCoin();
      }
      setModeState(newMode);
      if (newMode !== 'idle') {
        setIsExpanded(true);
      } else {
        setIsExpanded(false);
      }
    },
    [mode, audio]
  );

  const stopAllEngines = useCallback(() => {
    isSwitchingTrackRef.current = true;
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    isSwitchingTrackRef.current = false;
  }, []);

  const setMusicSource = useCallback(
    (source: 'youtube' | 'spotify' | 'stream') => {
      audio.playPixelCoin();
      if (source !== 'stream' && htmlAudioRef.current) {
        isSwitchingTrackRef.current = true;
        htmlAudioRef.current.pause();
        isSwitchingTrackRef.current = false;
      }
      setMusicSourceState(source);
    },
    [audio]
  );

  // Core internal playback starter with instant optimistic UI + optional debounce for rapid skipping
  const startTrackInternal = useCallback(
    (
      track: MixQueueItem,
      options: {
        isNewSeed: boolean;
        recordInHistory: boolean;
        debounceMs?: number;
      }
    ) => {
      const { isNewSeed, recordInHistory, debounceMs = 0 } = options;

      if (skipDebounceTimerRef.current) {
        clearTimeout(skipDebounceTimerRef.current);
        skipDebounceTimerRef.current = null;
      }
      if (prefetchTimerRef.current) {
        clearTimeout(prefetchTimerRef.current);
        prefetchTimerRef.current = null;
      }

      isSwitchingTrackRef.current = true;
      if (htmlAudioRef.current && !htmlAudioRef.current.paused) {
        htmlAudioRef.current.pause();
      }

      setMusicSourceState('stream');
      const loadToken = ++activeLoadTokenRef.current;

      const resolvedVid = track.videoId || extractYouTubeId(track.url);
      const normalizedTrack: MixQueueItem = {
        ...track,
        videoId: resolvedVid,
        title: track.title || 'Online Music Stream',
        artist: track.artist || 'YouTube Music',
        art:
          track.art ||
          (resolvedVid
            ? `https://i.ytimg.com/vi/${resolvedVid}/mqdefault.jpg`
            : DEFAULT_FALLBACK_ART),
        duration: track.duration || 210,
      };

      currentTrackRef.current = normalizedTrack;
      markTrackPlayed(normalizedTrack);

      // Remove from forward mix queue if it was sitting there
      if (!isNewSeed && mixQueueRef.current.length > 0) {
        const filteredQueue = mixQueueRef.current.filter((q) => !isTrackAlreadyPlayed(q));
        if (filteredQueue.length !== mixQueueRef.current.length) {
          syncMixQueueState(filteredQueue);
        }
      }

      // Push to Back/Next history stack when navigating forward or selecting a song
      if (recordInHistory) {
        const truncated = historyStackRef.current.slice(0, historyCursorRef.current + 1);
        truncated.push(normalizedTrack);
        if (truncated.length > 60) {
          truncated.shift();
        }
        historyStackRef.current = truncated;
        historyCursorRef.current = truncated.length - 1;
      }

      const hasElectronFullAudio =
        typeof window !== 'undefined' && Boolean((window as any).electronAPI?.getFullAudioUrl);

      // Update UI immediately (0ms) without layout shifts or pause flicker
      setMusic({
        id: normalizedTrack.videoId || normalizedTrack.url || normalizedTrack.title,
        videoId: normalizedTrack.videoId,
        title: normalizedTrack.title,
        artist: normalizedTrack.artist,
        album: 'YouTube Mix Audio',
        albumArt: normalizedTrack.art,
        duration: normalizedTrack.duration || 210,
        currentTime: 0,
        isPlaying: true,
        audioUrl: normalizedTrack.url,
        isLoadingAudio: hasElectronFullAudio,
      });

      const executeStreamLoad = () => {
        if (loadToken !== activeLoadTokenRef.current) return;

        // Refresh or top-up YouTube Radio Mix in background once user lands on the track
        if (isNewSeed) {
          fetchMixRecommendations(normalizedTrack, true).catch(() => {});
        } else if (mixQueueRef.current.length < 6 && !pendingMixFetchRef.current) {
          fetchMixRecommendations(normalizedTrack, false).catch(() => {});
        }

        const playResolvedStream = (
          finalUrl: string,
          finalDuration?: number,
          discoveredVideoId?: string
        ) => {
          if (loadToken !== activeLoadTokenRef.current) return;
          const audioEl = htmlAudioRef.current;
          if (!audioEl) return;

          if (discoveredVideoId && !normalizedTrack.videoId) {
            normalizedTrack.videoId = discoveredVideoId;
            markTrackPlayed(normalizedTrack);
            // If this was a search-by-text seed without a known videoId earlier, fetch real RD<videoId> Mix now!
            if (isNewSeed || mixQueueRef.current.length < 4) {
              fetchMixRecommendations(normalizedTrack, isNewSeed).catch(() => {});
            }
          }

          setMusic((prev) => ({
            ...prev,
            videoId: discoveredVideoId || prev.videoId,
            duration: finalDuration && finalDuration > 0 ? finalDuration : prev.duration,
            audioUrl: finalUrl,
            isLoadingAudio: false,
            isPlaying: true,
          }));

          isSwitchingTrackRef.current = false;
          audioEl.src = finalUrl;
          audioEl.currentTime = 0;
          audioEl.volume = musicVolumeRef.current;
          audioEl.play().catch((err) => {
            if (loadToken !== activeLoadTokenRef.current) return;
            // Ignore AbortError caused by rapid user skips
            if (err && (err.name === 'AbortError' || String(err).includes('interrupted'))) {
              return;
            }
            setMusic((prev) => ({ ...prev, isPlaying: false, isLoadingAudio: false }));
          });
        };

        if (hasElectronFullAudio) {
          const isDirectCustomUrl =
            (normalizedTrack.url.startsWith('http://') ||
              normalizedTrack.url.startsWith('https://')) &&
            !normalizedTrack.url.includes('itunes.apple.com');
          const searchQuery = isDirectCustomUrl
            ? normalizedTrack.url
            : `${normalizedTrack.artist ? normalizedTrack.artist + ' ' : ''}${normalizedTrack.title}`.trim();

          (window as any).electronAPI
            .getFullAudioUrl(searchQuery)
            .then((fullData: any) => {
              if (loadToken !== activeLoadTokenRef.current) return;
              if (fullData && fullData.audioUrl) {
                playResolvedStream(
                  fullData.audioUrl,
                  fullData.duration || normalizedTrack.duration,
                  fullData.videoId
                );
              } else {
                isSwitchingTrackRef.current = false;
                // Auto-skip broken/unavailable video once or twice instead of getting stuck
                if (consecutiveFailCountRef.current < 2 && mixQueueRef.current.length > 0) {
                  consecutiveFailCountRef.current += 1;
                  advanceMixNextRef.current(false);
                } else {
                  setMusic((prev) => ({ ...prev, isLoadingAudio: false, isPlaying: false }));
                }
              }
            })
            .catch(() => {
              if (loadToken !== activeLoadTokenRef.current) return;
              isSwitchingTrackRef.current = false;
              setMusic((prev) => ({ ...prev, isLoadingAudio: false, isPlaying: false }));
            });
        } else {
          playResolvedStream(normalizedTrack.url, normalizedTrack.duration);
        }
      };

      if (debounceMs > 0) {
        skipDebounceTimerRef.current = setTimeout(executeStreamLoad, debounceMs);
      } else {
        executeStreamLoad();
      }
    },
    [fetchMixRecommendations, isTrackAlreadyPlayed, markTrackPlayed, syncMixQueueState]
  );

  // Advance forward to the next guaranteed-unplayed track in YouTube Mix
  const advanceToNextMixTrack = useCallback(
    async (fromEnded: boolean = false) => {
      // 1. If user had navigated backward with Prev, step forward through history first
      if (!fromEnded && historyCursorRef.current < historyStackRef.current.length - 1) {
        historyCursorRef.current += 1;
        const forwardItem = historyStackRef.current[historyCursorRef.current];
        if (forwardItem) {
          startTrackInternal(forwardItem, {
            isNewSeed: false,
            recordInHistory: false,
            debounceMs: 180,
          });
          return;
        }
      }

      // 2. Pop next unplayed track from mixQueueRef
      const pullNextUnplayed = (): MixQueueItem | null => {
        const remaining = [...mixQueueRef.current];
        const curPrimary = currentTrackRef.current
          ? normalizePrimaryArtist(currentTrackRef.current.artist, currentTrackRef.current.title)
          : '';

        // Prefer an unplayed track whose artist differs from the song that just played
        let idx = remaining.findIndex(
          (item) =>
            !isTrackAlreadyPlayed(item) &&
            normalizePrimaryArtist(item.artist, item.title) !== curPrimary
        );
        if (idx === -1) {
          idx = remaining.findIndex((item) => !isTrackAlreadyPlayed(item));
        }
        if (idx === -1) return null;

        const [picked] = remaining.splice(idx, 1);
        const cleaned = remaining.filter((item) => !isTrackAlreadyPlayed(item));
        syncMixQueueState(cleaned);
        return picked;
      };

      let nextTrack = pullNextUnplayed();

      if (nextTrack) {
        startTrackInternal(nextTrack, {
          isNewSeed: false,
          recordInHistory: true,
          debounceMs: fromEnded ? 0 : 180,
        });
        return;
      }

      // 3. If Mix queue is still loading or ran dry, await/fetch fresh YouTube Mix tracks
      const waitToken = ++activeLoadTokenRef.current;
      setMusic((prev) => ({ ...prev, isLoadingAudio: true, isPlaying: true }));

      let refreshedQueue: MixQueueItem[] = [];
      if (pendingMixFetchRef.current) {
        refreshedQueue = await pendingMixFetchRef.current;
      }
      if (refreshedQueue.length === 0) {
        const seed =
          currentTrackRef.current ||
          STARTER_YOUTUBE_SEEDS.find((s) => !isTrackAlreadyPlayed(s)) ||
          STARTER_YOUTUBE_SEEDS[0];
        refreshedQueue = await fetchMixRecommendations(seed, false);
      }

      if (waitToken !== activeLoadTokenRef.current) return;

      nextTrack = pullNextUnplayed();
      if (nextTrack) {
        startTrackInternal(nextTrack, {
          isNewSeed: false,
          recordInHistory: true,
          debounceMs: 0,
        });
      } else {
        // Fallback to any unplayed starter seed if completely offline/empty
        const fallbackSeed = STARTER_YOUTUBE_SEEDS.find((s) => !isTrackAlreadyPlayed(s));
        if (fallbackSeed) {
          startTrackInternal(fallbackSeed, {
            isNewSeed: true,
            recordInHistory: true,
            debounceMs: 0,
          });
        } else {
          setMusic((prev) => ({ ...prev, isLoadingAudio: false, isPlaying: false }));
        }
      }
    },
    [fetchMixRecommendations, isTrackAlreadyPlayed, startTrackInternal, syncMixQueueState]
  );

  useEffect(() => {
    advanceMixNextRef.current = advanceToNextMixTrack;
  }, [advanceToNextMixTrack]);

  const loadStreamTrack = useCallback(
    (
      audioUrl: string,
      title: string,
      artist: string,
      albumArt?: string,
      durationSec?: number
    ) => {
      audio.playPixelClick();
      const vid = extractYouTubeId(audioUrl);
      startTrackInternal(
        {
          url: audioUrl,
          videoId: vid,
          title: title || 'Online Music Stream',
          artist: artist || 'YouTube Music',
          art:
            albumArt ||
            (vid ? `https://i.ytimg.com/vi/${vid}/mqdefault.jpg` : DEFAULT_FALLBACK_ART),
          duration: durationSec || 210,
        },
        {
          isNewSeed: true,
          recordInHistory: true,
          debounceMs: 0,
        }
      );
    },
    [audio, startTrackInternal]
  );

  const searchAndPlayMusic = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      audio.playPixelClick();

      // Search exact song on YouTube first, play ONLY top match as seed (do NOT dump search duplicates into mixQueue!)
      if (typeof window !== 'undefined' && (window as any).electronAPI?.searchMultiSource) {
        try {
          const ytItems = await (window as any).electronAPI.searchMultiSource(trimmed);
          if (Array.isArray(ytItems) && ytItems.length > 0) {
            const top = ytItems[0];
            startTrackInternal(
              {
                url: top.urlOrId,
                videoId: top.videoId || extractYouTubeId(top.urlOrId),
                title: top.title,
                artist: top.artist,
                art: top.art,
                duration: top.durationSec || 210,
              },
              {
                isNewSeed: true,
                recordInHistory: true,
                debounceMs: 0,
              }
            );
            return;
          }
        } catch {}
      }

      try {
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(
            trimmed
          )}&media=music&entity=song&limit=3`
        );
        const data = await res.json();
        if (data?.results && data.results.length > 0) {
          const track = data.results.find((r: any) => r.trackName) || data.results[0];
          if (track) {
            const fullDur = track.trackTimeMillis ? Math.round(track.trackTimeMillis / 1000) : 210;
            loadStreamTrack(
              `${track.artistName} - ${track.trackName}`,
              track.trackName || trimmed,
              track.artistName || 'Online Artist',
              track.artworkUrl100,
              fullDur
            );
            return;
          }
        }
      } catch {}

      loadStreamTrack(trimmed, trimmed, 'YouTube Music', undefined, 210);
    },
    [audio, loadStreamTrack, startTrackInternal]
  );

  const loadYouTubeTrack = useCallback(
    (urlOrId: string, title?: string, artist?: string) => {
      loadStreamTrack(urlOrId.trim(), title || 'YouTube Audio', artist || 'YouTube Music');
    },
    [loadStreamTrack]
  );

  const loadSpotifyTrack = useCallback(
    async (urlOrId: string, title?: string) => {
      audio.playPixelClick();
      const raw = urlOrId.trim();

      if (raw.includes('spotify.com/')) {
        try {
          const cleanUrl = raw.split('?')[0];
          const res = await fetch(
            `https://open.spotify.com/oembed?url=${encodeURIComponent(cleanUrl)}`
          );
          const data = await res.json();
          if (data?.title) {
            loadStreamTrack(data.title, data.title, 'Spotify Stream', data.thumbnail_url, 210);
            return;
          }
        } catch {}
      }

      if (title && title !== 'Custom Spotify Track') {
        loadStreamTrack(title, title, 'Spotify Stream', undefined, 210);
        return;
      }

      stopAllEngines();
      let trackId = raw;
      if (trackId.includes('open.spotify.com/track/')) {
        const match = trackId.match(/track\/([^?&]+)/);
        if (match) trackId = match[1];
      }
      setSpotifyTrackId(trackId);
      setMusicSourceState('spotify');
      setMusic({
        id: trackId,
        title: title || 'Spotify Track',
        artist: 'Spotify Player',
        album: 'Spotify Web',
        albumArt:
          'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&auto=format&fit=crop&q=80',
        duration: 210,
        currentTime: 0,
        isPlaying: true,
      });
    },
    [audio, stopAllEngines, loadStreamTrack]
  );

  const togglePlayPause = useCallback(() => {
    audio.playPixelClick();
    if (!music.title) {
      const first =
        STARTER_YOUTUBE_SEEDS.find((s) => !isTrackAlreadyPlayed(s)) || STARTER_YOUTUBE_SEEDS[0];
      startTrackInternal(first, {
        isNewSeed: true,
        recordInHistory: true,
        debounceMs: 0,
      });
      return;
    }
    if (musicSource === 'stream' && htmlAudioRef.current) {
      if (music.isLoadingAudio) return;
      if (htmlAudioRef.current.paused) {
        htmlAudioRef.current.play().catch(() => {});
      } else {
        htmlAudioRef.current.pause();
      }
    } else if (musicSource === 'youtube') {
      const iframe = document.getElementById('youtube-island-player') as HTMLIFrameElement | null;
      const nextPlaying = !music.isPlaying;
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: nextPlaying ? 'playVideo' : 'pauseVideo',
            args: [],
          }),
          '*'
        );
      }
      setMusic((prev) => ({ ...prev, isPlaying: nextPlaying }));
    } else {
      setMusic((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
    }
  }, [
    audio,
    musicSource,
    music.title,
    music.isPlaying,
    music.isLoadingAudio,
    isTrackAlreadyPlayed,
    startTrackInternal,
  ]);

  const skipTrack = useCallback(
    (direction: 'next' | 'prev') => {
      audio.playPixelClick();

      if (direction === 'prev') {
        // If > 4 seconds into song and no earlier history, or > 6 seconds in, restart current song cleanly
        if (
          htmlAudioRef.current &&
          htmlAudioRef.current.currentTime > 5 &&
          historyCursorRef.current <= 0
        ) {
          htmlAudioRef.current.currentTime = 0;
          setMusic((prev) => ({ ...prev, currentTime: 0 }));
          return;
        }
        if (historyCursorRef.current > 0) {
          historyCursorRef.current -= 1;
          const prevItem = historyStackRef.current[historyCursorRef.current];
          if (prevItem) {
            startTrackInternal(prevItem, {
              isNewSeed: false,
              recordInHistory: false,
              debounceMs: 180,
            });
            return;
          }
        }
        if (htmlAudioRef.current) {
          htmlAudioRef.current.currentTime = 0;
          setMusic((prev) => ({ ...prev, currentTime: 0 }));
        }
        return;
      }

      // Direction === 'next': advance smoothly through YouTube Mix without repeating any played song
      advanceToNextMixTrack(false);
    },
    [audio, advanceToNextMixTrack, startTrackInternal]
  );

  const seekTrack = useCallback(
    (progressRatio: number) => {
      audio.playPixelSelect();
      if (musicSource === 'stream' && htmlAudioRef.current && !music.isLoadingAudio) {
        const dur =
          Number.isFinite(htmlAudioRef.current.duration) && htmlAudioRef.current.duration > 0
            ? htmlAudioRef.current.duration
            : music.duration || 200;
        const nextTime = Math.max(0, Math.min(dur, progressRatio * dur));
        htmlAudioRef.current.currentTime = nextTime;
        setMusic((prev) => ({ ...prev, currentTime: Math.floor(nextTime) }));
      }
    },
    [audio, musicSource, music.duration, music.isLoadingAudio]
  );

  const setMusicVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setMusicVolumeState(clamped);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = clamped;
    }
    const iframe = document.getElementById('youtube-island-player') as HTMLIFrameElement | null;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'setVolume',
          args: [Math.round(clamped * 100)],
        }),
        '*'
      );
    }
  }, []);

  // Call active timer ticker
  useEffect(() => {
    if (call.status !== 'active') return;
    const interval = setInterval(() => {
      setCall((prev) => ({ ...prev, durationSeconds: prev.durationSeconds + 1 }));
    }, 1000);
    return () => clearInterval(interval);
  }, [call.status]);

  const acceptCall = useCallback(() => {
    audio.playPixelVictory();
    setCall((prev) => ({ ...prev, status: 'active', durationSeconds: 0 }));
  }, [audio]);

  const endCall = useCallback(() => {
    audio.playPixelLaser();
    setCall((prev) => ({ ...prev, status: 'ended' }));
    setTimeout(() => {
      setMode('idle');
      setCall((prev) => ({ ...prev, status: 'incoming', durationSeconds: 0 }));
    }, 600);
  }, [audio, setMode]);

  const toggleMuteCall = useCallback(() => {
    audio.playPixelClick();
    setCall((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, [audio]);

  const toggleSpeakerCall = useCallback(() => {
    audio.playPixelClick();
    setCall((prev) => ({ ...prev, isSpeaker: !prev.isSpeaker }));
  }, [audio]);

  // Timer countdown ticker
  useEffect(() => {
    if (!timer.isRunning || timer.remainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev.remainingSeconds <= 1) {
          audio.playPixelVictory();
          return { ...prev, remainingSeconds: 0, isRunning: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning, timer.remainingSeconds, audio]);

  const startTimer = useCallback(
    (seconds?: number) => {
      audio.playPixelPowerUp();
      setTimer((prev) => ({
        ...prev,
        remainingSeconds:
          seconds !== undefined ? seconds : prev.remainingSeconds || prev.initialSeconds,
        initialSeconds: seconds !== undefined ? seconds : prev.initialSeconds,
        isRunning: true,
      }));
    },
    [audio]
  );

  const pauseTimer = useCallback(() => {
    audio.playPixelClick();
    setTimer((prev) => ({ ...prev, isRunning: false }));
  }, [audio]);

  const resetTimer = useCallback(() => {
    audio.playPixelLaser();
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: prev.initialSeconds,
      isRunning: false,
    }));
  }, [audio]);

  // Battery charging trigger
  const triggerCharging = useCallback(
    (level: number = 88) => {
      audio.playPixelPowerUp();
      setBattery({
        level,
        isCharging: true,
        deviceName: 'CYBER LAPTOP PRO',
        deviceType: 'macbook',
      });
      setMode('battery');
    },
    [audio, setMode]
  );

  // AirDrop transfer ticker
  useEffect(() => {
    if (airdrop.status !== 'transferring' || airdrop.progress >= 100) return;
    const interval = setInterval(() => {
      setAirdrop((prev) => {
        if (prev.progress >= 95) {
          audio.playPixelVictory();
          try {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.15 },
              colors: ['#00FFCC', '#FF007F', '#FFFF00'],
            });
          } catch {}
          return { ...prev, progress: 100, status: 'completed' };
        }
        return { ...prev, progress: prev.progress + 6 };
      });
    }, 400);
    return () => clearInterval(interval);
  }, [airdrop.status, airdrop.progress, audio]);

  const triggerAirDrop = useCallback(
    (fileName?: string) => {
      audio.playPixelCoin();
      setAirdrop({
        senderName: 'Sarah Jenkins',
        senderAvatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
        fileName: fileName || 'legendary_pixel_loot.dng',
        fileSize: '34.2 MB',
        fileType: 'archive',
        progress: 10,
        status: 'transferring',
      });
      setMode('airdrop');
    },
    [audio, setMode]
  );

  const acceptAirDrop = useCallback(() => {
    audio.playPixelVictory();
    setAirdrop((prev) => ({ ...prev, status: 'completed' }));
  }, [audio]);

  const declineAirDrop = useCallback(() => {
    audio.playPixelLaser();
    setAirdrop((prev) => ({ ...prev, status: 'declined' }));
    setTimeout(() => setMode('idle'), 400);
  }, [audio, setMode]);

  // Notification trigger
  const triggerNotification = useCallback(
    (notif: Partial<NotificationState>) => {
      audio.playPixelCoin();
      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }

      setNotification({
        id: Math.random().toString(),
        title: notif.title || 'QUEST UPDATE',
        message: notif.message || '',
        iconType: notif.iconType || 'bell',
        accentColor: notif.accentColor || '#38BDF8',
      });
      setMode('notification');

      notificationTimeoutRef.current = setTimeout(() => {
        setMode('idle');
      }, 3500);
    },
    [audio, setMode]
  );

  return (
    <IslandContext.Provider
      value={{
        mode,
        setMode,
        isExpanded,
        setIsExpanded,
        springConfig,
        setSpringConfig,
        soundEnabled,
        setSoundEnabled,
        music,
        setMusic,
        togglePlayPause,
        skipTrack,
        seekTrack,
        musicVolume,
        setMusicVolume,
        musicSource,
        setMusicSource,
        youtubeVideoId,
        spotifyTrackId,
        mixQueue,
        loadYouTubeTrack,
        loadSpotifyTrack,
        loadStreamTrack,
        searchAndPlayMusic,
        call,
        setCall,
        acceptCall,
        endCall,
        toggleMuteCall,
        toggleSpeakerCall,
        timer,
        setTimer,
        startTimer,
        pauseTimer,
        resetTimer,
        battery,
        setBattery,
        triggerCharging,
        airdrop,
        setAirdrop,
        triggerAirDrop,
        acceptAirDrop,
        declineAirDrop,
        notification,
        setNotification,
        triggerNotification,
        theme,
        setTheme,
        catVariant,
        setCatVariant,
        autoPlayMix,
        setAutoPlayMix,
        contextMenuOpen,
        setContextMenuOpen,
        wallpaper,
        setWallpaper,
        displayMode,
        setDisplayMode,
        deviceFrame,
        setDeviceFrame,
        crtScanlines,
        setCrtScanlines,
        audio,
      }}
    >
      {children}
    </IslandContext.Provider>
  );
};

export const useIslandContext = (): IslandContextType => {
  const context = useContext(IslandContext);
  if (!context) {
    throw new Error('useIslandContext must be used within an IslandProvider');
  }
  return context;
};
