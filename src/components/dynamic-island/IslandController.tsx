import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  IslandContextType,
  IslandMode,
  SpringConfig,
  MusicTrack,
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
import { chiptuneEngine } from '../../utils/chiptuneEngine';

const IslandContext = createContext<IslandContextType | undefined>(undefined);

const INITIAL_SPRING: SpringConfig = {
  stiffness: 440,
  damping: 28,
  mass: 0.85,
};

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
  const [musicSource, setMusicSourceState] = useState<'chiptune' | 'youtube' | 'spotify' | 'stream'>('stream');
  const [youtubeVideoId] = useState<string>('jfKfPfyJRdk');
  const [spotifyTrackId, setSpotifyTrackId] = useState<string>('4cOdK2wGLETKBW3PvgPWqT');
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeLoadTokenRef = useRef<number>(0);
  const autoPlayMixRef = useRef<boolean>(true);
  const playedHistoryRef = useRef<Set<string>>(new Set());
  const currentArtistRef = useRef<string>('The Weeknd');
  const currentTitleRef = useRef<string>('Blinding Lights');

  useEffect(() => {
    autoPlayMixRef.current = autoPlayMix;
  }, [autoPlayMix]);
  const streamPlaylistRef = useRef<{ url: string; title: string; artist: string; art: string; duration?: number }[]>([
    {
      url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/19/d6/60/19d660ff-e3a9-8377-15a3-ce4b28e89cac/mzaf_18422426156481158187.plus.aac.p.m4a',
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/6f/bc/e6/6fbce6c4-c38c-72d8-4fd0-66cfff32f679/20UMGIM12176.rgb.jpg/100x100bb.jpg',
      duration: 200,
    },
    {
      url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/6a/21/ae6a2188-3402-214d-be3e-10473798d770/mzaf_1639432720182834181.plus.aac.p.m4a',
      title: 'Never Gonna Give You Up',
      artist: 'Rick Astley',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/db/9e/2a/db9e2ae0-cb9f-f2a9-2774-de399dff2580/4099964133639.jpg/100x100bb.jpg',
      duration: 213,
    },
    {
      url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/69/69/d0/6969d05d-96e4-3a65-b608-2abcad8f60a6/mzaf_5958289193447409525.plus.aac.p.m4a',
      title: 'Coffee Break - Lo-Fi Chill Cafe',
      artist: 'FM STAR (Lofi Records)',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/26/a0/43/26a043d7-151b-32ed-6358-8773de1a1085/4550796537359_cover.jpg/100x100bb.jpg',
      duration: 166,
    },
    {
      url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/bc/45/b1/bc45b1ec-8b86-cc6f-a73c-fcb7493a24ba/mzaf_11040802461335981372.plus.aac.p.m4a',
      title: 'Freestyler (Synthwave Retro Beat)',
      artist: 'Aries Beats',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/80/28/cc/8028cca3-8641-0304-f469-3bcdbcc82f33/4050215702370.jpg/100x100bb.jpg',
      duration: 252,
    },
  ]);
  const streamIdxRef = useRef<number>(0);

  const audio = useAudioFeedback(soundEnabled);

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

  // Sync music state from chiptune engine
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
    message: '+500 EXP: 8-Bit Groove',
    iconType: 'success',
    accentColor: '#10B981',
  });

  const notificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize HTML5 Audio Stream Element
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audioEl = new Audio();
    audioEl.volume = 0.6;
    audioEl.loop = false;

    const onTimeUpdate = () => {
      setMusic((prev) => ({
        ...prev,
        currentTime: Math.floor(audioEl.currentTime || 0),
        duration:
          Number.isFinite(audioEl.duration) && audioEl.duration > 0
            ? Math.floor(audioEl.duration)
            : prev.duration || 200,
      }));
    };

    const onPlay = () => {
      setMusic((prev) => ({ ...prev, isPlaying: true, isLoadingAudio: false }));
    };

    const onPause = () => {
      setMusic((prev) => ({ ...prev, isPlaying: false }));
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        setMusic((prev) => ({
          ...prev,
          duration: Math.floor(audioEl.duration),
          isLoadingAudio: false,
        }));
      }
    };

    const onEnded = async () => {
      // YouTube Play Mix style auto-advance to next or related song!
      if (!autoPlayMixRef.current) {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
        return;
      }

      const list = streamPlaylistRef.current;
      // Try next unplayed song in current queue first
      if (list.length > 1) {
        const nextIdx = (streamIdxRef.current + 1) % list.length;
        const candidate = list[nextIdx];
        const key = `${candidate.artist}-${candidate.title}`.toLowerCase();
        if (!playedHistoryRef.current.has(key) || nextIdx !== 0) {
          streamIdxRef.current = nextIdx;
          loadStreamTrackRef.current(
            candidate.url,
            candidate.title,
            candidate.artist,
            candidate.art,
            candidate.duration
          );
          return;
        }
      }

      // Fetch fresh related songs for Play Mix based on current artist
      try {
        const artistQuery = currentArtistRef.current || 'Popular Hits';
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(artistQuery)}&media=music&entity=song&limit=15`
        );
        const data = await res.json();
        if (data?.results && data.results.length > 0) {
          const candidates = data.results.filter((r: any) => {
            const k = `${r.artistName}-${r.trackName}`.toLowerCase();
            return (
              r.trackName &&
              r.trackName.toLowerCase() !== currentTitleRef.current.toLowerCase() &&
              !playedHistoryRef.current.has(k)
            );
          });
          const picked = candidates[0] || data.results[Math.floor(Math.random() * data.results.length)];
          if (picked) {
            const dur = picked.trackTimeMillis ? Math.round(picked.trackTimeMillis / 1000) : 210;
            loadStreamTrackRef.current(
              picked.previewUrl || picked.trackName,
              picked.trackName,
              picked.artistName || artistQuery,
              picked.artworkUrl100,
              dur
            );
            return;
          }
        }
      } catch {}

      // Fallback to next item in playlist
      if (list.length > 0) {
        streamIdxRef.current = (streamIdxRef.current + 1) % list.length;
        const nextItem = list[streamIdxRef.current];
        loadStreamTrackRef.current(
          nextItem.url,
          nextItem.title,
          nextItem.artist,
          nextItem.art,
          nextItem.duration
        );
      }
    };

    audioEl.addEventListener('timeupdate', onTimeUpdate);
    audioEl.addEventListener('play', onPlay);
    audioEl.addEventListener('pause', onPause);
    audioEl.addEventListener('loadedmetadata', onLoadedMetadata);
    audioEl.addEventListener('ended', onEnded);
    htmlAudioRef.current = audioEl;

    return () => {
      audioEl.pause();
      audioEl.removeEventListener('timeupdate', onTimeUpdate);
      audioEl.removeEventListener('play', onPlay);
      audioEl.removeEventListener('pause', onPause);
      audioEl.removeEventListener('loadedmetadata', onLoadedMetadata);
      audioEl.removeEventListener('ended', onEnded);
    };
  }, []);

  // Subscribe to Chiptune Engine state changes
  useEffect(() => {
    const unsubscribe = chiptuneEngine.subscribe(() => {
      const cur = chiptuneEngine.getCurrentTrack();
      const isPlay = chiptuneEngine.getIsPlaying();
      const time = chiptuneEngine.getElapsedTime();

      setMusic((prev) => {
        if (!isPlay && prev.audioUrl) return prev;
        return {
          ...prev,
          id: cur.id,
          title: cur.title,
          artist: cur.artist,
          album: cur.album,
          albumArt: cur.albumArt,
          duration: cur.duration,
          currentTime: time,
          isPlaying: isPlay,
          audioUrl: undefined,
        };
      });
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Real Laptop Battery Sync (jika didukung peramban/OS)
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any).getBattery().then((bm: any) => {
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
      }).catch(() => {});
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
    chiptuneEngine.pause();
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  }, []);

  const setMusicSource = useCallback((source: 'chiptune' | 'youtube' | 'spotify' | 'stream') => {
    audio.playPixelCoin();
    if (source !== 'chiptune') {
      chiptuneEngine.pause();
    }
    if (source !== 'stream' && htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    setMusicSourceState(source);
  }, [audio]);

  const loadStreamTrack = useCallback((
    audioUrl: string,
    title: string,
    artist: string,
    albumArt?: string,
    durationSec?: number
  ) => {
    audio.playPixelPowerUp();
    chiptuneEngine.pause();
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    setMusicSourceState('stream');

    const loadToken = ++activeLoadTokenRef.current;
    const hasElectronFullAudio =
      typeof window !== 'undefined' && Boolean((window as any).electronAPI?.getFullAudioUrl);

    currentTitleRef.current = title || 'Online Music Stream';
    currentArtistRef.current = artist || 'Live Audio';
    playedHistoryRef.current.add(`${currentArtistRef.current}-${currentTitleRef.current}`.toLowerCase());

    // Automatically populate Play Mix queue with related songs in background if queue is small
    if (artist && artist !== 'Live Audio') {
      fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&media=music&entity=song&limit=10`
      )
        .then((r) => r.json())
        .then((data) => {
          if (data?.results && data.results.length > 1) {
            const mixTracks = data.results
              .filter((r: any) => r.trackName)
              .map((r: any) => ({
                url: r.previewUrl || r.trackName,
                title: r.trackName,
                artist: r.artistName || artist,
                art: r.artworkUrl100 || albumArt || '',
                duration: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 210,
              }));
            if (mixTracks.length > 0) {
              streamPlaylistRef.current = mixTracks;
              const curIdx = mixTracks.findIndex(
                (t: any) => t.title.toLowerCase() === (title || '').toLowerCase()
              );
              streamIdxRef.current = curIdx >= 0 ? curIdx : 0;
            }
          }
        })
        .catch(() => {});
    }

    setMusic({
      id: audioUrl || title,
      title: title || 'Online Music Stream',
      artist: artist || 'Live Audio',
      album: 'Full Track Audio',
      albumArt: albumArt || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=160&auto=format&fit=crop&q=80',
      duration: durationSec || 210,
      currentTime: 0,
      isPlaying: true,
      audioUrl,
      isLoadingAudio: hasElectronFullAudio,
    });

    const playDirectUrl = (finalUrl: string, finalDuration?: number) => {
      if (loadToken !== activeLoadTokenRef.current) return;
      if (!htmlAudioRef.current) return;
      if (finalDuration && finalDuration > 0) {
        setMusic((prev) => ({
          ...prev,
          duration: finalDuration,
          audioUrl: finalUrl,
          isLoadingAudio: false,
        }));
      } else {
        setMusic((prev) => ({
          ...prev,
          audioUrl: finalUrl,
          isLoadingAudio: false,
        }));
      }
      htmlAudioRef.current.src = finalUrl;
      htmlAudioRef.current.currentTime = 0;
      htmlAudioRef.current.volume = musicVolume;
      htmlAudioRef.current.play().catch(() => {
        setMusicSourceState('chiptune');
        chiptuneEngine.playTrack(0);
      });
    };

    // If running in Electron desktop app, resolve full-length track from 0:00 via local yt-dlp SoundCloud extraction!
    if (hasElectronFullAudio) {
      const isDirectCustomUrl =
        (audioUrl.startsWith('http://') || audioUrl.startsWith('https://')) &&
        !audioUrl.includes('itunes.apple.com');
      const searchQuery = isDirectCustomUrl
        ? audioUrl
        : `${artist ? artist + ' ' : ''}${title}`.trim();

      (window as any).electronAPI
        .getFullAudioUrl(searchQuery)
        .then((fullData: any) => {
          if (loadToken !== activeLoadTokenRef.current) return;
          if (fullData && fullData.audioUrl) {
            playDirectUrl(fullData.audioUrl, fullData.duration || durationSec);
          } else {
            // Never play 30s chorus preview if user wants full song; fallback to full Chiptune synth if offline
            setMusic((prev) => ({ ...prev, isLoadingAudio: false }));
            setMusicSourceState('chiptune');
            chiptuneEngine.playTrack(0);
          }
        })
        .catch(() => {
          if (loadToken !== activeLoadTokenRef.current) return;
          setMusic((prev) => ({ ...prev, isLoadingAudio: false }));
          setMusicSourceState('chiptune');
          chiptuneEngine.playTrack(0);
        });
    } else {
      playDirectUrl(audioUrl, durationSec);
    }
  }, [audio, musicVolume]);

  const loadStreamTrackRef = useRef(loadStreamTrack);
  useEffect(() => {
    loadStreamTrackRef.current = loadStreamTrack;
  }, [loadStreamTrack]);

  const playChiptuneTrack = useCallback((trackIndex: number = 0) => {
    audio.playPixelPowerUp();
    activeLoadTokenRef.current++;
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    setMusicSourceState('chiptune');
    chiptuneEngine.playTrack(trackIndex);
  }, [audio]);

  const searchAndPlayMusic = useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    audio.playPixelPowerUp();

    // If running in Electron desktop app, prioritize exact YouTube / Multi-source query directly so any song or long mix plays accurately!
    if (typeof window !== 'undefined' && (window as any).electronAPI?.searchMultiSource) {
      try {
        const ytItems = await (window as any).electronAPI.searchMultiSource(trimmed);
        if (Array.isArray(ytItems) && ytItems.length > 0) {
          const top = ytItems[0];
          streamPlaylistRef.current = ytItems.map((item: any) => ({
            url: item.urlOrId,
            title: item.title,
            artist: item.artist,
            art: item.art,
            duration: item.durationSec || 210,
          }));
          streamIdxRef.current = 0;
          loadStreamTrack(top.urlOrId, top.title, top.artist, top.art, top.durationSec);
          return;
        }
      } catch {}
    }

    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&media=music&entity=song&limit=5`
      );
      const data = await res.json();
      if (data?.results && data.results.length > 0) {
        const track = data.results.find((r: any) => r.trackName) || data.results[0];
        if (track) {
          streamPlaylistRef.current = data.results
            .filter((r: any) => r.trackName)
            .map((r: any) => ({
              url: `${r.artistName} - ${r.trackName}`,
              title: r.trackName || trimmed,
              artist: r.artistName || 'Online Artist',
              art: r.artworkUrl100 || '',
              duration: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 210,
            }));
          streamIdxRef.current = 0;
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
    } catch {
      // Continue below
    }

    if (typeof window !== 'undefined' && (window as any).electronAPI?.getFullAudioUrl) {
      loadStreamTrack(trimmed, trimmed, 'YouTube Full Audio', undefined, 210);
      return;
    }

    playChiptuneTrack(0);
  }, [audio, loadStreamTrack, playChiptuneTrack]);

  const loadYouTubeTrack = useCallback((urlOrId: string, title?: string, artist?: string) => {
    // Route YouTube URLs or searches through full audio stream player so it plays full song from 0:00 with real controls!
    loadStreamTrack(urlOrId.trim(), title || 'YouTube Full Audio', artist || 'YouTube Music');
  }, [loadStreamTrack]);

  const loadSpotifyTrack = useCallback(async (urlOrId: string, title?: string) => {
    audio.playPixelPowerUp();
    const raw = urlOrId.trim();

    // If user pasted a Spotify URL, resolve exact song title & thumbnail via Spotify oEmbed API and play full track!
    if (raw.includes('spotify.com/')) {
      try {
        const cleanUrl = raw.split('?')[0];
        const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(cleanUrl)}`);
        const data = await res.json();
        if (data?.title) {
          loadStreamTrack(data.title, data.title, 'Spotify Full Stream', data.thumbnail_url, 210);
          return;
        }
      } catch {}
    }

    if (title && title !== 'Custom Spotify Track') {
      loadStreamTrack(title, title, 'Spotify Full Stream', undefined, 210);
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
      albumArt: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&auto=format&fit=crop&q=80',
      duration: 210,
      currentTime: 0,
      isPlaying: true,
    });
  }, [audio, stopAllEngines, loadStreamTrack]);

  const togglePlayPause = useCallback(() => {
    audio.playPixelClick();
    if (!music.title) {
      const first = streamPlaylistRef.current[0];
      loadStreamTrack(first.url, first.title, first.artist, first.art);
      return;
    }
    if (musicSource === 'chiptune') {
      chiptuneEngine.togglePlayPause();
    } else if (musicSource === 'stream' && htmlAudioRef.current) {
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
  }, [audio, musicSource, music.title, music.isPlaying, loadStreamTrack]);

  const skipTrack = useCallback(
    (direction: 'next' | 'prev') => {
      audio.playPixelPowerUp();
      if (musicSource === 'chiptune') {
        if (direction === 'next') {
          chiptuneEngine.nextTrack();
        } else {
          chiptuneEngine.prevTrack();
        }
      } else {
        const list = streamPlaylistRef.current;
        if (list.length > 0) {
          const delta = direction === 'next' ? 1 : -1;
          streamIdxRef.current = (streamIdxRef.current + delta + list.length) % list.length;
          const nextItem = list[streamIdxRef.current];
          loadStreamTrack(nextItem.url, nextItem.title, nextItem.artist, nextItem.art, nextItem.duration);
        }
      }
    },
    [audio, musicSource, loadStreamTrack]
  );

  const seekTrack = useCallback(
    (progressRatio: number) => {
      audio.playPixelSelect();
      if (musicSource === 'chiptune') {
        chiptuneEngine.seek(progressRatio);
      } else if (musicSource === 'stream' && htmlAudioRef.current) {
        const dur =
          Number.isFinite(htmlAudioRef.current.duration) && htmlAudioRef.current.duration > 0
            ? htmlAudioRef.current.duration
            : music.duration || 200;
        htmlAudioRef.current.currentTime = Math.max(0, Math.min(dur, progressRatio * dur));
      }
    },
    [audio, musicSource, music.duration]
  );

  const setMusicVolume = useCallback(
    (vol: number) => {
      setMusicVolumeState(vol);
      chiptuneEngine.setVolume(vol);
      if (htmlAudioRef.current) {
        htmlAudioRef.current.volume = Math.max(0, Math.min(1, vol));
      }
      const iframe = document.getElementById('youtube-island-player') as HTMLIFrameElement | null;
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'setVolume',
            args: [Math.round(vol * 100)],
          }),
          '*'
        );
      }
    },
    []
  );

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
        remainingSeconds: seconds !== undefined ? seconds : prev.remainingSeconds || prev.initialSeconds,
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
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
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
        loadYouTubeTrack,
        loadSpotifyTrack,
        loadStreamTrack,
        searchAndPlayMusic,
        playChiptuneTrack,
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
