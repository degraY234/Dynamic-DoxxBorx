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
  WallpaperStyle,
} from '../../types/island';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';

const IslandContext = createContext<IslandContextType | undefined>(undefined);

const INITIAL_SPRING: SpringConfig = {
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

const SAMPLE_TRACKS: MusicTrack[] = [
  {
    id: '1',
    title: 'Neon Horizon',
    artist: 'Starlight Symphony',
    album: 'Odyssey Echoes',
    albumArt: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=160&auto=format&fit=crop&q=80',
    duration: 215,
    currentTime: 64,
    isPlaying: true,
  },
  {
    id: '2',
    title: 'Cyber Drift',
    artist: 'Aura Soundscape',
    album: 'Future Reverie',
    albumArt: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=160&auto=format&fit=crop&q=80',
    duration: 198,
    currentTime: 42,
    isPlaying: true,
  },
  {
    id: '3',
    title: 'Solar Resonance',
    artist: 'Quantum Pulse',
    album: 'Celestial Motion',
    albumArt: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=160&auto=format&fit=crop&q=80',
    duration: 240,
    currentTime: 105,
    isPlaying: true,
  },
];

export const IslandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<IslandMode>('idle');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [springConfig, setSpringConfig] = useState<SpringConfig>(INITIAL_SPRING);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeStyle>('ios-dark');
  const [wallpaper, setWallpaper] = useState<WallpaperStyle>('liquid');
  const [deviceFrame, setDeviceFrame] = useState<boolean>(false);

  const audio = useAudioFeedback(soundEnabled);

  // Music state
  const [, setCurrentTrackIndex] = useState(0);
  const [music, setMusic] = useState<MusicTrack>(SAMPLE_TRACKS[0]);

  // Call state
  const [call, setCall] = useState<CallState>({
    callerName: 'Alex Rivera',
    callerNumber: 'Mobile',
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
    label: 'Tea Steep',
  });

  // Battery state
  const [battery, setBattery] = useState<BatteryState>({
    level: 84,
    isCharging: true,
    deviceName: 'iPhone 16 Pro',
    deviceType: 'iphone',
  });

  // AirDrop state
  const [airdrop, setAirdrop] = useState<AirDropState>({
    senderName: 'Sarah Jenkins',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
    fileName: 'IMG_8492_ProRAW.dng',
    fileSize: '48.2 MB',
    fileType: 'image',
    progress: 42,
    status: 'transferring',
  });

  // Notification state
  const [notification, setNotification] = useState<NotificationState>({
    id: '1',
    title: 'Silent Mode',
    message: 'On',
    iconType: 'silent-on',
    accentColor: '#FF453A',
  });

  const previousModeRef = useRef<IslandMode>('idle');
  const notificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setMode = useCallback((newMode: IslandMode) => {
    if (newMode !== mode) {
      previousModeRef.current = mode;
      audio.playSnap();
    }
    setModeState(newMode);
    if (newMode !== 'idle') {
      setIsExpanded(true);
    } else {
      setIsExpanded(false);
    }
  }, [mode, audio]);

  // Music playback ticker
  useEffect(() => {
    if (!music.isPlaying) return;
    const interval = setInterval(() => {
      setMusic((prev) => {
        if (prev.currentTime >= prev.duration) {
          return { ...prev, currentTime: 0 };
        }
        return { ...prev, currentTime: prev.currentTime + 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [music.isPlaying]);

  const togglePlayPause = useCallback(() => {
    audio.playClick();
    setMusic((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, [audio]);

  const skipTrack = useCallback((direction: 'next' | 'prev') => {
    audio.playClick();
    setCurrentTrackIndex((prevIndex) => {
      const nextIndex =
        direction === 'next'
          ? (prevIndex + 1) % SAMPLE_TRACKS.length
          : (prevIndex - 1 + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length;
      const nextTrack = SAMPLE_TRACKS[nextIndex];
      setMusic({ ...nextTrack, isPlaying: true });
      return nextIndex;
    });
  }, [audio]);

  const seekTrack = useCallback((progressRatio: number) => {
    audio.playClick();
    setMusic((prev) => ({
      ...prev,
      currentTime: Math.round(progressRatio * prev.duration),
    }));
  }, [audio]);

  // Call active timer ticker
  useEffect(() => {
    if (call.status !== 'active') return;
    const interval = setInterval(() => {
      setCall((prev) => ({ ...prev, durationSeconds: prev.durationSeconds + 1 }));
    }, 1000);
    return () => clearInterval(interval);
  }, [call.status]);

  const acceptCall = useCallback(() => {
    audio.playSuccess();
    setCall((prev) => ({ ...prev, status: 'active', durationSeconds: 0 }));
  }, [audio]);

  const endCall = useCallback(() => {
    audio.playClick();
    setCall((prev) => ({ ...prev, status: 'ended' }));
    setTimeout(() => {
      setMode('idle');
      setCall((prev) => ({ ...prev, status: 'incoming', durationSeconds: 0 }));
    }, 600);
  }, [audio, setMode]);

  const toggleMuteCall = useCallback(() => {
    audio.playClick();
    setCall((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, [audio]);

  const toggleSpeakerCall = useCallback(() => {
    audio.playClick();
    setCall((prev) => ({ ...prev, isSpeaker: !prev.isSpeaker }));
  }, [audio]);

  // Timer countdown ticker
  useEffect(() => {
    if (!timer.isRunning || timer.remainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev.remainingSeconds <= 1) {
          audio.playSuccess();
          return { ...prev, remainingSeconds: 0, isRunning: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning, timer.remainingSeconds, audio]);

  const startTimer = useCallback((seconds?: number) => {
    audio.playClick();
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: seconds !== undefined ? seconds : prev.remainingSeconds || prev.initialSeconds,
      initialSeconds: seconds !== undefined ? seconds : prev.initialSeconds,
      isRunning: true,
    }));
  }, [audio]);

  const pauseTimer = useCallback(() => {
    audio.playClick();
    setTimer((prev) => ({ ...prev, isRunning: false }));
  }, [audio]);

  const resetTimer = useCallback(() => {
    audio.playClick();
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: prev.initialSeconds,
      isRunning: false,
    }));
  }, [audio]);

  // Battery charging trigger
  const triggerCharging = useCallback((level: number = 88) => {
    audio.playAlert();
    setBattery({
      level,
      isCharging: true,
      deviceName: 'iPhone 16 Pro',
      deviceType: 'iphone',
    });
    setMode('battery');
  }, [audio, setMode]);

  // AirDrop transfer ticker
  useEffect(() => {
    if (airdrop.status !== 'transferring' || airdrop.progress >= 100) return;
    const interval = setInterval(() => {
      setAirdrop((prev) => {
        if (prev.progress >= 95) {
          audio.playSuccess();
          try {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.15 },
              colors: ['#0A84FF', '#30D158', '#BF5AF2'],
            });
          } catch {}
          return { ...prev, progress: 100, status: 'completed' };
        }
        return { ...prev, progress: prev.progress + 6 };
      });
    }, 400);
    return () => clearInterval(interval);
  }, [airdrop.status, airdrop.progress, audio]);

  const triggerAirDrop = useCallback((fileName?: string) => {
    audio.playAlert();
    setAirdrop({
      senderName: 'Sarah Jenkins',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
      fileName: fileName || 'Sunset_4K_ProRes.mov',
      fileSize: '342 MB',
      fileType: 'video',
      progress: 5,
      status: 'transferring',
    });
    setMode('airdrop');
  }, [audio, setMode]);

  const acceptAirDrop = useCallback(() => {
    audio.playSuccess();
    setAirdrop((prev) => ({ ...prev, status: 'completed' }));
  }, [audio]);

  const declineAirDrop = useCallback(() => {
    audio.playClick();
    setAirdrop((prev) => ({ ...prev, status: 'declined' }));
    setTimeout(() => setMode('idle'), 400);
  }, [audio, setMode]);

  // Notification trigger
  const triggerNotification = useCallback((notif: Partial<NotificationState>) => {
    audio.playAlert();
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }

    setNotification({
      id: Math.random().toString(),
      title: notif.title || 'Notification',
      message: notif.message || '',
      iconType: notif.iconType || 'bell',
      accentColor: notif.accentColor || '#0A84FF',
    });
    setMode('notification');

    notificationTimeoutRef.current = setTimeout(() => {
      setMode('idle');
    }, 3800);
  }, [audio, setMode]);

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
        wallpaper,
        setWallpaper,
        deviceFrame,
        setDeviceFrame,
      }}
    >
      {children}
    </IslandContext.Provider>
  );
};

export const useIslandContext = () => {
  const context = useContext(IslandContext);
  if (!context) {
    throw new Error('useIslandContext must be used within an IslandProvider');
  }
  return context;
};
