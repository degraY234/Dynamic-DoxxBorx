export type IslandMode =
  | 'idle'
  | 'music'
  | 'call'
  | 'timer'
  | 'battery'
  | 'airdrop'
  | 'notification';

export type IslandSize = 'compact' | 'minimal' | 'expanded' | 'ultra';

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  duration: number; // in seconds
  currentTime: number;
  isPlaying: boolean;
}

export interface CallState {
  callerName: string;
  callerNumber?: string;
  callerAvatar: string;
  status: 'incoming' | 'active' | 'ended';
  durationSeconds: number;
  isMuted: boolean;
  isSpeaker: boolean;
}

export interface TimerState {
  initialSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  label: string;
}

export interface BatteryState {
  level: number;
  isCharging: boolean;
  deviceName: string;
  deviceType: 'iphone' | 'airpods' | 'watch' | 'macbook';
}

export interface AirDropState {
  senderName: string;
  senderAvatar: string;
  fileName: string;
  fileSize: string;
  fileType: 'image' | 'video' | 'document' | 'archive';
  progress: number; // 0 to 100
  status: 'transferring' | 'completed' | 'declined';
}

export interface NotificationState {
  id: string;
  title: string;
  message: string;
  iconType: 'bell' | 'faceid' | 'silent-on' | 'silent-off' | 'airpods' | 'lock' | 'success';
  accentColor?: string;
}

export type ThemeStyle = 'ios-dark' | 'pure-black' | 'glass-frost' | 'cyberpunk' | 'titanium';

export type WallpaperStyle = 'liquid' | 'aurora' | 'midnight' | 'cyber' | 'gradient';

export interface IslandContextType {
  mode: IslandMode;
  setMode: (mode: IslandMode) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean | ((prev: boolean) => boolean)) => void;
  springConfig: SpringConfig;
  setSpringConfig: React.Dispatch<React.SetStateAction<SpringConfig>>;
  
  // Audio SFX toggle
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  
  // Views data states
  music: MusicTrack;
  setMusic: React.Dispatch<React.SetStateAction<MusicTrack>>;
  togglePlayPause: () => void;
  skipTrack: (direction: 'next' | 'prev') => void;
  seekTrack: (progressRatio: number) => void;
  
  call: CallState;
  setCall: React.Dispatch<React.SetStateAction<CallState>>;
  acceptCall: () => void;
  endCall: () => void;
  toggleMuteCall: () => void;
  toggleSpeakerCall: () => void;
  
  timer: TimerState;
  setTimer: React.Dispatch<React.SetStateAction<TimerState>>;
  startTimer: (seconds?: number) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  
  battery: BatteryState;
  setBattery: React.Dispatch<React.SetStateAction<BatteryState>>;
  triggerCharging: (level?: number) => void;
  
  airdrop: AirDropState;
  setAirdrop: React.Dispatch<React.SetStateAction<AirDropState>>;
  triggerAirDrop: (fileName?: string) => void;
  acceptAirDrop: () => void;
  declineAirDrop: () => void;
  
  notification: NotificationState;
  setNotification: React.Dispatch<React.SetStateAction<NotificationState>>;
  triggerNotification: (notif: Partial<NotificationState>) => void;
  
  // Visual presentation settings
  theme: ThemeStyle;
  setTheme: (theme: ThemeStyle) => void;
  wallpaper: WallpaperStyle;
  setWallpaper: (wp: WallpaperStyle) => void;
  deviceFrame: boolean;
  setDeviceFrame: (enabled: boolean) => void;
}
