import React, { useState, useEffect } from 'react';
import {
  IslandProvider,
  useIslandContext,
} from './components/dynamic-island/IslandController';
import { DynamicIsland } from './components/dynamic-island/DynamicIsland';
import { PlaygroundControls } from './components/controls/PlaygroundControls';
import { ThemeSelector } from './components/controls/ThemeSelector';
import {
  Wifi,
  Signal,
  Battery,
  Sparkles,
  Gamepad2,
  Tv,
  Volume2,
  VolumeX,
  Apple,
  Maximize2,
  Minimize2,
  Music,
  Timer,
  Settings,
  Laptop,
  ChevronUp,
  ChevronDown,
  X,
  Radio,
  Cat,
  Palette,
} from 'lucide-react';
import { IslandMode, ThemeStyle, CatVariant } from './types/island';

const RealDesktopHUD: React.FC = () => {
  const {
    mode,
    setMode,
    isExpanded,
    setIsExpanded,
    theme,
    wallpaper,
    setDisplayMode,
    triggerAirDrop,
    triggerNotification,
    triggerCharging,
    audio,
    crtScanlines,
  } = useIslandContext();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showDock, setShowDock] = useState<boolean>(true);
  const [showDrawer, setShowDrawer] = useState<boolean>(false);

  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  // Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(
        new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(now)
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    audio.playPixelClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const getWallpaperGradient = () => {
    switch (wallpaper) {
      case 'pixel-grid':
        return 'from-purple-950 via-slate-950 to-black';
      case 'synthwave':
        return 'from-fuchsia-950 via-indigo-950 to-black';
      case 'aurora':
        return 'from-emerald-950 via-teal-950/80 to-slate-950';
      case 'midnight':
        return 'from-slate-950 via-neutral-950 to-black';
      case 'cyber':
        return 'from-purple-950 via-indigo-950 to-neutral-950';
      case 'gradient':
        return 'from-amber-950/80 via-rose-950/90 to-slate-950';
      case 'liquid':
      default:
        return 'from-blue-950/80 via-indigo-950/90 to-black';
    }
  };

  const quickModes: { id: IslandMode; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'music', label: 'Musik', icon: <Music className="w-4 h-4" />, color: 'hover:text-pink-400' },
    { id: 'timer', label: 'Timer', icon: <Timer className="w-4 h-4" />, color: 'hover:text-amber-400' },
    { id: 'idle', label: 'Min Notch', icon: <MinusPillIcon />, color: 'hover:text-neutral-300' },
  ];

  return (
    <div
      className={`fixed inset-0 w-screen h-screen overflow-hidden bg-gradient-to-b ${getWallpaperGradient()} text-white select-none transition-colors duration-700 ${
        crtScanlines ? 'crt-scanlines' : ''
      }`}
    >
      {/* Top ambient lighting aura directly behind the Island */}
      <div className="absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-cyan-500/15 via-pink-500/10 to-transparent pointer-events-none blur-3xl z-10" />

      {/* =========================================================================
          1. THE REAL DYNAMIC ISLAND: PINNED RIGHT AT THE TOP EDGE OF THE LAPTOP SCREEN
          ========================================================================= */}
      <div className="fixed top-2 sm:top-3.5 inset-x-0 flex justify-center z-50 pointer-events-none">
        <div className="pointer-events-auto filter drop-shadow-[0_20px_45px_rgba(0,0,0,0.85)]">
          <DynamicIsland />
        </div>
      </div>

      {/* =========================================================================
          2. MINIMALIST TOP STATUS BAR (LEFT & RIGHT OF SCREEN)
          ========================================================================= */}
      <div className="fixed top-0 inset-x-0 h-10 px-5 flex items-center justify-between text-xs text-neutral-400 z-30 pointer-events-none">
        {/* Left: System Branding */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <span className="flex items-center gap-1.5 font-bold text-white text-xs">
            <span className="text-pink-400">⚡</span>
            <span>Dashboard Island HUD</span>
          </span>
          <span className="hidden md:inline px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10px] text-neutral-300">
            Layar Laptop Aktif
          </span>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Mode Layar Penuh (F11)'}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 text-neutral-200 text-xs transition-all hover:scale-105 active:scale-95 shadow-md"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-400" /> : <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Keluar Fullscreen' : 'Layar Penuh (F11)'}</span>
          </button>

          {/* Settings Drawer Button */}
          <button
            onClick={() => {
              audio.playPixelClick();
              setShowDrawer(!showDrawer);
            }}
            title="Buka Pengaturan & Soundboard Lengkap"
            className={`p-1.5 rounded-full backdrop-blur-md border border-white/10 transition-all hover:scale-105 active:scale-95 shadow-md ${
              showDrawer ? 'bg-pink-500 text-black border-pink-400' : 'bg-black/40 hover:bg-black/60 text-neutral-300'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          3. CENTER AMBIENT DESKTOP CLOCK & STATUS
          ========================================================================= */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4 pt-12">
        <div className="transition-all duration-500 flex flex-col items-center">
          <span className={`text-xs sm:text-sm uppercase tracking-widest text-neutral-400 font-medium ${isPixel ? 'font-pixel text-[9px] text-pink-400' : ''}`}>
            {currentDate}
          </span>
          <h1
            className={`text-6xl sm:text-8xl md:text-9xl font-extralight tracking-tight text-white/90 drop-shadow-[0_10px_35px_rgba(0,0,0,0.8)] mt-2 font-mono ${
              isPixel ? 'font-arcade text-7xl text-cyan-300' : ''
            }`}
          >
            {currentTime || '12:00:00'}
          </h1>
          <p className="mt-4 text-xs text-neutral-400/80 max-w-md">
            Dynamic Island melayang presisi di bagian atas layar laptop Anda. Klik langsung pada island atau gunakan dock di bawah.
          </p>
        </div>
      </div>

      {/* =========================================================================
          4. FLOATING MACOS / IOS STYLE DESKTOP CONTROL DOCK (BOTTOM)
          ========================================================================= */}
      <div className="fixed bottom-4 inset-x-0 flex flex-col items-center z-40 pointer-events-none">
        {/* Toggle Hide/Show Pill Button */}
        <button
          onClick={() => {
            audio.playPixelClick();
            setShowDock(!showDock);
          }}
          className="pointer-events-auto mb-2 px-3 py-1 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-lg border border-white/10 text-[10px] text-neutral-400 hover:text-white flex items-center gap-1.5 transition-all shadow-lg active:scale-95"
        >
          {showDock ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          <span>{showDock ? 'Sembunyikan Dock' : 'Tampilkan Dock Kontrol'}</span>
        </button>

        {showDock && (
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 rounded-2xl bg-black/60 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all animate-in fade-in slide-in-from-bottom-3 duration-300">
            {/* Quick Mode Buttons */}
            {quickModes.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'airdrop') {
                      triggerAirDrop();
                    } else if (item.id === 'notification') {
                      triggerNotification({
                        title: 'NOTIFIKASI LAPTOP',
                        message: 'Dynamic Island aktif di puncak layar dashboard!',
                      });
                    } else if (item.id === 'battery') {
                      triggerCharging();
                    } else {
                      setMode(item.id);
                    }
                  }}
                  title={`Uji Fitur: ${item.label}`}
                  className={`flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl transition-all ${
                    active
                      ? 'bg-white/20 text-white shadow-inner scale-105 border border-white/30'
                      : 'bg-white/5 hover:bg-white/10 text-neutral-300 hover:scale-105'
                  } ${item.color} active:scale-95`}
                >
                  {item.icon}
                  <span className="text-[9px] mt-1 font-medium scale-90">{item.label}</span>
                </button>
              );
            })}

            <div className="w-px h-8 bg-white/15 mx-1" />

            {/* Quick Toggle Expand / Collapse */}
            <button
              onClick={() => {
                audio.playPixelClick();
                setIsExpanded(!isExpanded);
              }}
              title={isExpanded ? 'Kecilkan Island (Pill)' : 'Buka Island (Expanded)'}
              className={`flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl transition-all bg-white/5 hover:bg-white/10 text-neutral-300 active:scale-95 ${
                isExpanded ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="text-[9px] mt-1 font-medium scale-90">{isExpanded ? 'Kecil' : 'Besar'}</span>
            </button>

            {/* Quick Switch to Mockup Mode */}
            <button
              onClick={() => {
                audio.playPixelPowerUp();
                setDisplayMode('laptop');
              }}
              title="Ganti ke Tampilan Mockup Laptop Web"
              className="flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl transition-all bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-cyan-400 active:scale-95"
            >
              <Laptop className="w-4 h-4" />
              <span className="text-[9px] mt-1 font-medium scale-90">Mockup</span>
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          5. SLIDE-OVER DRAWER FOR ADVANCED SETTINGS, THEMES & SOUNDBOARD
          ========================================================================= */}
      {showDrawer && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-neutral-950/95 backdrop-blur-3xl border-l border-white/15 shadow-[0_0_80px_rgba(0,0,0,0.9)] z-50 p-6 overflow-y-auto flex flex-col gap-6 animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎛️</span>
              <h3 className="font-bold text-base text-white">Panel Pengaturan & Soundboard</h3>
            </div>
            <button
              onClick={() => setShowDrawer(false)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ThemeSelector />
          <PlaygroundControls />
        </div>
      )}
    </div>
  );
};

const DesktopFloatingOverlay: React.FC = () => {
  const {
    mode,
    setMode,
    theme,
    setTheme,
    catVariant,
    setCatVariant,
    autoPlayMix,
    setAutoPlayMix,
    contextMenuOpen,
    setContextMenuOpen,
    audio,
    soundEnabled,
    setSoundEnabled,
  } = useIslandContext();

  const modes: { id: IslandMode; label: string; icon: React.ReactNode }[] = [
    { id: 'music', label: 'Musik Player', icon: <Music className="w-3.5 h-3.5 shrink-0 text-pink-400" /> },
    { id: 'timer', label: 'Focus Timer', icon: <Timer className="w-3.5 h-3.5 shrink-0 text-amber-400" /> },
    { id: 'idle', label: 'Mode Kecil', icon: <MinusPillIcon /> },
  ];

  const catOptions: { id: CatVariant; label: string; badge: string; color: string }[] = [
    { id: 'cyber-neko', label: 'Cyber Neko', badge: '👾', color: '#38bdf8' },
    { id: 'black-void', label: 'Kuro Void', badge: '🐈‍⬛', color: '#facc15' },
    { id: 'calico-lucky', label: 'Miko Calico', badge: '🐾', color: '#fb923c' },
    { id: 'orange-tabby', label: 'Oyen Tabby', badge: '🐱', color: '#f97316' },
    { id: 'sakura-mochii', label: 'Sakura Mochi', badge: '🌸', color: '#f472b6' },
    { id: 'white-snow', label: 'Shiro Snow', badge: '❄️', color: '#e2e8f0' },
  ];

  const themes: { id: ThemeStyle; label: string; dot: string }[] = [
    { id: 'pixel-arcade', label: 'Neon Arcade', dot: '#ec4899' },
    { id: 'cyberpunk', label: 'Cyberpunk', dot: '#06b6d4' },
    { id: 'sakura-pink', label: 'Sakura Pink', dot: '#f472b6' },
    { id: 'emerald-matrix', label: 'Emerald Matrix', dot: '#10b981' },
    { id: 'sunset-gold', label: 'Sunset Gold', dot: '#f59e0b' },
    { id: 'arctic-neon', label: 'Arctic Ice', dot: '#38bdf8' },
    { id: 'glass-frost', label: 'Royal Amethyst', dot: '#818cf8' },
    { id: 'ios-dark', label: 'Midnight Slate', dot: '#3b82f6' },
    { id: 'pure-black', label: 'Pure OLED', dot: '#18181b' },
    { id: 'titanium', label: 'Titanium Metal', dot: '#a1a1aa' },
    { id: 'pixel-gameboy', label: 'GameBoy Retro', dot: '#8bac0f' },
  ];

  const getSettingsPanelStyle = () => {
    switch (theme) {
      case 'sakura-pink':
        return 'bg-gradient-to-b from-[#2b0b1e] via-[#1c0613] to-[#0f030a] border-pink-400 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(244,114,182,0.35)]';
      case 'emerald-matrix':
        return 'bg-gradient-to-b from-[#052918] via-[#03190f] to-[#010d07] border-emerald-400 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(16,185,129,0.35)]';
      case 'sunset-gold':
        return 'bg-gradient-to-b from-[#2e1504] via-[#1c0d02] to-[#0f0601] border-amber-400 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(245,158,11,0.35)]';
      case 'arctic-neon':
      case 'cyberpunk':
        return 'bg-gradient-to-b from-[#082236] via-[#051521] to-[#020a10] border-cyan-400 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(34,211,238,0.35)]';
      case 'glass-frost':
        return 'bg-gradient-to-b from-[#1e1b4b] via-[#13112e] to-[#090817] border-indigo-400 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(129,140,248,0.35)]';
      case 'titanium':
        return 'bg-gradient-to-b from-[#27272f] via-[#1a1a20] to-[#101014] border-neutral-400 shadow-[0_25px_70px_rgba(0,0,0,1)]';
      case 'pixel-gameboy':
        return 'bg-[#0f380f] border-[#8bac0f] shadow-[0_25px_70px_rgba(0,0,0,1)]';
      case 'pixel-arcade':
      default:
        return 'bg-gradient-to-b from-[#150f2a] via-[#0d091b] to-[#070510] border-pink-500 shadow-[0_25px_70px_rgba(0,0,0,1),0_0_35px_rgba(236,72,153,0.35)]';
    }
  };

  const handleSelectMode = (targetMode: IslandMode) => {
    audio.playPixelClick();
    setMode(targetMode);
    setContextMenuOpen(false);
  };

  const closeApp = () => {
    if (typeof window !== 'undefined' && (window as any).electronAPI?.close) {
      (window as any).electronAPI.close();
    }
  };

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        audio.playPixelClick();
        setContextMenuOpen((prev) => !prev);
      }}
      className="w-full h-screen flex flex-col items-center justify-start overflow-hidden bg-transparent select-none relative pt-1 pb-5 px-4"
    >
      {/* THE FLOATING DYNAMIC ISLAND DIRECTLY ON DESKTOP */}
      <div className="relative z-50 shrink-0 flex flex-col items-center">
        <DynamicIsland />
      </div>

      {/* SLEEK SOLID RIGHT-CLICK SETTINGS PANEL (Scrollable, Responsive, Never Clipped!) */}
      {contextMenuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          className={`mt-2.5 z-50 w-[500px] max-w-full min-h-0 flex flex-col rounded-3xl border-2 text-xs text-white overflow-hidden animate-in zoom-in-95 duration-150 ${getSettingsPanelStyle()}`}
        >
          {/* Sticky Header */}
          <div className="shrink-0 flex items-center justify-between px-4 pt-3.5 pb-2.5 border-b border-white/15 bg-black/20">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-xl bg-gradient-to-tr from-pink-500 to-cyan-400 text-black flex items-center justify-center font-extrabold text-xs shadow-[0_0_12px_rgba(236,72,153,0.5)] shrink-0">
                ⚡
              </span>
              <div>
                <h4 className="font-bold text-white text-xs leading-none tracking-wide">
                  CONTROL CENTER ISLAND
                </h4>
                <p className="text-[9.5px] text-cyan-300/90 mt-1 font-medium">
                  Klik kanan pada Island untuk buka / tutup • Scroll ke bawah untuk semua opsi
                </p>
              </div>
            </div>
            <button
              onClick={() => setContextMenuOpen(false)}
              title="Tutup Control Center"
              className="p-1.5 rounded-xl bg-[#1e1e2a] hover:bg-pink-500 text-neutral-300 hover:text-black border border-white/15 transition-all shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 min-h-0 max-h-[320px] overflow-y-auto overscroll-contain custom-control-scroll px-4 py-3 space-y-3.5">
            {/* 1. Mode Switcher & Auto-Play Mix */}
            <div className="grid grid-cols-4 gap-2">
              {modes.map((m) => {
                const isActive = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMode(m.id)}
                    className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl text-[10px] whitespace-nowrap transition-all border ${
                      isActive
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-black font-bold border-pink-300 shadow-[0_0_14px_rgba(236,72,153,0.45)] [&_svg]:!text-black'
                        : 'bg-[#181824] hover:bg-[#222233] text-neutral-200 border-white/10'
                    }`}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => {
                  audio.playPixelCoin();
                  setAutoPlayMix(!autoPlayMix);
                }}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl text-[10px] whitespace-nowrap font-bold transition-all border ${
                  autoPlayMix
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black border-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                    : 'bg-[#181824] text-neutral-400 border-white/10 hover:text-white'
                }`}
                title="Otomatis putar lagu berikutnya seperti YouTube Mix"
              >
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span>{autoPlayMix ? 'Mix: ON' : 'Mix: OFF'}</span>
              </button>
            </div>

            {/* 2. Animated Cat Character Selector */}
            <div className="space-y-2 pt-2.5 border-t border-white/15">
              <span className="text-[9.5px] text-pink-300 uppercase font-extrabold tracking-wider flex items-center gap-1.5 px-0.5">
                <Cat className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <span>Karakter Kucing Animasi (6 Pilihan):</span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {catOptions.map((c) => {
                  const active = catVariant === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        audio.playPixelCoin();
                        setCatVariant(c.id);
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left text-[10.5px] whitespace-nowrap transition-all border ${
                        active
                          ? 'bg-gradient-to-r from-pink-500/40 to-purple-600/40 text-white font-bold border-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.35)]'
                          : 'bg-[#161622] hover:bg-[#202030] text-neutral-200 border-white/10'
                      }`}
                    >
                      <span className="shrink-0 text-xs">{c.badge}</span>
                      <span>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Island Theme Selector (11 Solid Rich Themes - 3 Spacious Columns, Zero Truncation) */}
            <div className="space-y-2 pt-2.5 border-t border-white/15 pb-1">
              <span className="text-[9.5px] text-cyan-300 uppercase font-extrabold tracking-wider flex items-center gap-1.5 px-0.5">
                <Palette className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Tema Warna Solid Island (11 Tema):</span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {themes.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        audio.playPixelClick();
                        setTheme(t.id);
                      }}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left text-[10px] whitespace-nowrap transition-all border ${
                        active
                          ? 'bg-gradient-to-r from-cyan-500 to-sky-400 text-black font-extrabold border-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                          : 'bg-[#161622] hover:bg-[#222234] text-neutral-200 hover:text-white border-white/10'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/60 shadow-sm"
                        style={{ backgroundColor: t.dot }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Footer: Sound SFX & Quit */}
          <div className="shrink-0 px-4 py-2.5 border-t border-white/15 bg-black/25 flex items-center justify-between">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181824] hover:bg-[#232334] border border-white/10 text-[10px] text-neutral-200 hover:text-white font-semibold transition-all"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-red-400 shrink-0" />
              )}
              <span>{soundEnabled ? 'SFX: Aktif' : 'SFX: Mute'}</span>
            </button>

            <button
              onClick={closeApp}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 border border-red-400/50 text-white text-[10px] font-bold shadow-[0_0_12px_rgba(225,29,72,0.4)] transition-all"
            >
              Tutup Island
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const MinusPillIcon = () => (
  <div className="w-3.5 h-1.5 rounded-full bg-current opacity-80" />
);

const IslandAppContent: React.FC = () => {
  const { wallpaper, displayMode, setDisplayMode, theme, crtScanlines } = useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  // If running in Desktop Native mode (Electron), render the clean desktop overlay!
  const isElectron = typeof window !== 'undefined' && Boolean((window as any).electronAPI?.isElectron);
  if (isElectron) {
    return <DesktopFloatingOverlay />;
  }

  // If displayMode is 'desktop-hud', show the full-screen clean real laptop dashboard HUD!
  if (displayMode === 'desktop-hud') {
    return <RealDesktopHUD />;
  }

  const getWallpaperGradient = () => {
    switch (wallpaper) {
      case 'pixel-grid':
        return 'from-purple-950 via-slate-950 to-black';
      case 'synthwave':
        return 'from-fuchsia-950 via-indigo-950 to-black';
      case 'aurora':
        return 'from-emerald-950 via-teal-950/80 to-slate-950';
      case 'midnight':
        return 'from-slate-950 via-neutral-950 to-black';
      case 'cyber':
        return 'from-purple-950 via-indigo-950 to-neutral-950';
      case 'gradient':
        return 'from-amber-950/80 via-rose-950/90 to-slate-950';
      case 'liquid':
      default:
        return 'from-blue-950/80 via-indigo-950/90 to-black';
    }
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b ${getWallpaperGradient()} text-white flex flex-col items-center transition-colors duration-700 selection:bg-pink-500 selection:text-white pb-16 ${
        crtScanlines ? 'crt-scanlines' : ''
      }`}
    >
      {/* Top ambient lighting aura */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-pink-500/10 via-cyan-500/5 to-transparent pointer-events-none blur-3xl" />

      {/* Navigation Header */}
      <header className={`w-full max-w-6xl px-6 py-4 flex items-center justify-between z-20 ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-black border-2 border-pink-500 flex items-center justify-center shadow-[3px_3px_0_#ec4899]">
            <span className="text-pink-400 text-sm font-bold">👾</span>
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base tracking-tight flex items-center gap-2">
              Dynamic Island Pro
              <span className={`text-[9px] px-2 py-0.5 border ${isPixel ? 'bg-pink-500 text-black border-black font-bold' : 'rounded-full bg-blue-500/20 text-blue-400 border-blue-500/30 font-mono'}`}>
                {isPixel ? '8-BIT EDITION' : 'v2.0'}
              </span>
            </h1>
            <p className="text-[11px] text-neutral-400">
              Interactive Floating Island • YouTube Radio Mix • Hi-Fi Audio Stream
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-neutral-300">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>YouTube Radio Mix & SFX</span>
          </div>
          <button
            onClick={() => setDisplayMode('desktop-hud')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 text-black font-bold border-2 border-black shadow-[2px_2px_0_#000] hover:bg-cyan-400 transition-all active:translate-y-0.5 cursor-pointer"
          >
            <Laptop className="w-4 h-4" />
            <span>Mode Layar Laptop</span>
          </button>
        </div>
      </header>

      {/* Main Island Stage based on Display Mode */}
      <main className="w-full max-w-6xl px-4 flex flex-col items-center gap-8 mt-2 z-10">
        {/* =========================================================================
            MODE 1: LAPTOP DASHBOARD (FLOATING TOP NOTCH OVER SIMULATED LAPTOP SCREEN)
            ========================================================================= */}
        {displayMode === 'laptop' && (
          <div className="w-full max-w-4xl flex flex-col items-center">
            {/* Laptop Display Bezel */}
            <div className="relative w-full h-[520px] rounded-2xl bg-[#141416] p-2.5 shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_2px_2px_rgba(255,255,255,0.08)] border-2 border-[#2b2b32] flex flex-col overflow-hidden">
              {/* Laptop Webcam Dot */}
              <div className="absolute top-1 inset-x-0 flex justify-center z-50 pointer-events-none">
                <div className="w-2.5 h-2.5 rounded-full bg-black border border-neutral-700/80 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-emerald-500/80" />
                </div>
              </div>

              {/* Laptop Screen Area */}
              <div className={`relative w-full h-full rounded-xl overflow-hidden flex flex-col justify-between bg-gradient-to-b ${getWallpaperGradient()} shadow-inner`}>
                {/* Simulated Desktop Menu Bar */}
                <div className="w-full h-7 bg-black/60 backdrop-blur-md px-4 flex items-center justify-between text-[11px] text-neutral-300 border-b border-white/5 select-none z-30">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white flex items-center gap-1">
                      {isPixel ? '👾' : <Apple className="w-3.5 h-3.5" />}
                      <span className={isPixel ? 'font-pixel text-[8px]' : ''}>RetroOS</span>
                    </span>
                    <span className="hidden sm:inline hover:text-white cursor-pointer">File</span>
                    <span className="hidden sm:inline hover:text-white cursor-pointer">Edit</span>
                    <span className="hidden sm:inline hover:text-white cursor-pointer">View</span>
                    <span className="hidden sm:inline hover:text-white cursor-pointer">Audio</span>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[10px]">
                    <span className="hidden sm:flex items-center gap-1 text-emerald-400">
                      <Volume2 className="w-3 h-3" />
                      <span>8-Bit Active</span>
                    </span>
                    <div className="flex items-center gap-1.5 text-neutral-400">
                      <Wifi className="w-3 h-3" />
                      <Battery className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <span className="font-semibold text-white">23:30</span>
                  </div>
                </div>

                {/* THE DYNAMIC ISLAND: FLOATING RIGHT AT THE TOP CENTER OF THE LAPTOP */}
                <div className="absolute top-8 inset-x-0 flex justify-center z-40 pointer-events-none">
                  <div className="pointer-events-auto filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]">
                    <DynamicIsland />
                  </div>
                </div>

                {/* Desktop Wallpaper Content & Retro Grid */}
                <div className="flex-1 flex flex-col items-center justify-center text-center select-none pointer-events-none pt-24 pb-8 px-6">
                  <div className="relative">
                    <h2 className={`tracking-tight ${isPixel ? 'font-pixel text-xl sm:text-2xl text-pink-400 drop-shadow-[2px_2px_0_#000]' : 'text-4xl sm:text-5xl font-light text-white/90'}`}>
                      {isPixel ? 'CYBER LAPTOP 1984' : 'Dynamic Island HUD'}
                    </h2>
                    <p className={`mt-3 text-neutral-400 max-w-md mx-auto ${isPixel ? 'font-pixel text-[8px] text-cyan-300' : 'text-xs'}`}>
                      Island melayang secara presisi di atas dashboard laptop. Klik island untuk expand atau uji audio player di atas!
                    </p>
                  </div>
                </div>

                {/* Laptop Desktop Dock Silhouettes */}
                <div className="w-full pb-3 flex justify-center z-20 pointer-events-none">
                  <div className="px-4 py-1.5 rounded-2xl bg-black/40 backdrop-blur-lg border border-white/10 flex items-center gap-3">
                    <div className="w-6 h-6 rounded-lg bg-pink-500/80 flex items-center justify-center text-xs">🎵</div>
                    <div className="w-6 h-6 rounded-lg bg-cyan-500/80 flex items-center justify-center text-xs">🎮</div>
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/80 flex items-center justify-center text-xs">💬</div>
                    <div className="w-6 h-6 rounded-lg bg-amber-500/80 flex items-center justify-center text-xs">⚙️</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Bottom Hinge / Base Stand */}
            <div className="w-full max-w-4xl h-4 bg-gradient-to-b from-[#2b2b32] to-[#1c1c20] rounded-b-xl border-t border-white/10 shadow-2xl flex justify-center items-center">
              <div className="w-24 h-1.5 rounded-full bg-[#111114]" />
            </div>
          </div>
        )}

        {/* =========================================================================
            MODE 2: RETRO GAMEBOY HANDHELD CONSOLE MOCKUP
            ========================================================================= */}
        {displayMode === 'retro-console' && (
          <div className="relative w-[380px] h-[720px] rounded-[40px] bg-[#d1d5db] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.9),inset_0_2px_3px_rgba(255,255,255,0.8)] border-[6px] border-[#9ca3af] flex flex-col justify-between select-none">
            {/* Top Screen Bezel */}
            <div className="w-full h-[380px] rounded-2xl bg-[#374151] p-4 flex flex-col justify-between shadow-inner border-4 border-[#1f2937]">
              <div className="flex items-center justify-between text-[8px] font-pixel text-neutral-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  BATTERY
                </span>
                <span>DOT MATRIX DISPLAY</span>
              </div>

              {/* GameBoy Screen */}
              <div className={`relative w-full h-[300px] rounded-lg overflow-hidden flex flex-col items-center pt-2 ${theme === 'pixel-gameboy' ? 'bg-[#9bbc0f]' : 'bg-black'}`}>
                <div className="absolute top-2 inset-x-0 flex justify-center z-30">
                  <DynamicIsland />
                </div>
                <div className="flex-1 flex flex-col items-center justify-center text-center font-pixel text-[8px] text-[#0f380f] pt-16">
                  <span>8-BIT RETRO CONSOLE</span>
                  <span className="mt-2 text-[7px] text-[#306230]">READY PLAYER ONE</span>
                </div>
              </div>
            </div>

            {/* Logo */}
            <div className="text-center font-pixel text-[10px] text-[#4b5563] tracking-widest my-1">
              GAME BOY PRO
            </div>

            {/* Controls (D-Pad and A/B Buttons) */}
            <div className="flex items-center justify-between px-4 pb-4">
              {/* D-Pad */}
              <div className="relative w-24 h-24">
                <div className="absolute top-0 left-8 w-8 h-24 bg-[#1f2937] rounded-sm shadow-md" />
                <div className="absolute top-8 left-0 w-24 h-8 bg-[#1f2937] rounded-sm shadow-md" />
                <div className="absolute top-8 left-8 w-8 h-8 bg-[#111827] rounded-full" />
              </div>

              {/* A & B Buttons */}
              <div className="flex gap-4 rotate-[-25deg]">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-[#991b1b] shadow-md border-2 border-[#7f1d1d] active:translate-y-0.5 cursor-pointer" />
                  <span className="font-pixel text-[8px] text-[#4b5563]">B</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-[#991b1b] shadow-md border-2 border-[#7f1d1d] active:translate-y-0.5 cursor-pointer" />
                  <span className="font-pixel text-[8px] text-[#4b5563]">A</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            MODE 3: IPHONE 16 PRO HARDWARE FRAME
            ========================================================================= */}
        {displayMode === 'phone' && (
          <div className="relative w-[390px] h-[780px] rounded-[55px] bg-[#1a1a1d] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.9),inset_0_0_2px_2px_rgba(255,255,255,0.15)] border-[4px] border-[#38383e] flex flex-col overflow-hidden">
            <div className={`relative w-full h-full rounded-[45px] overflow-hidden flex flex-col justify-between bg-gradient-to-b ${getWallpaperGradient()} shadow-inner`}>
              <div className="relative w-full pt-3 px-7 flex items-center justify-between text-xs font-semibold text-white/90 z-40 select-none">
                <span>9:41</span>
                <div className="flex items-center gap-2 text-white/90">
                  <Signal className="w-3.5 h-3.5" />
                  <Wifi className="w-3.5 h-3.5" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              <div className="absolute top-2 inset-x-0 flex justify-center z-50">
                <DynamicIsland />
              </div>

              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center select-none pointer-events-none pt-12">
                <span className="text-xs uppercase tracking-widest text-neutral-400 font-medium">
                  Monday, November 23
                </span>
                <h2 className="text-6xl font-light tracking-tight text-white/95 mt-1">
                  09:41
                </h2>
                <div className="mt-8 text-neutral-400 text-xs">
                  Tap Island above to expand widgets.
                </div>
              </div>

              <div className="w-full pb-3 flex justify-center z-40">
                <div className="w-36 h-1 rounded-full bg-white/70" />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            MODE 4: FREE FLOATING NOTCH
            ========================================================================= */}
        {displayMode === 'floating' && (
          <div className="w-full flex flex-col items-center">
            <div className="relative w-full min-h-[250px] flex justify-center items-start pt-6">
              <DynamicIsland />
            </div>
            <p className="text-xs text-neutral-400 text-center -mt-2">
              Free-floating desktop HUD notch. Click anywhere on the Dynamic Island to toggle.
            </p>
          </div>
        )}

        {/* Global Controls & Theme Switcher */}
        <div className="w-full max-w-4xl flex flex-col gap-5">
          <ThemeSelector />
          <PlaygroundControls />
        </div>

        {/* Feature Highlights */}
        <section className={`w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 ${isPixel ? 'font-pixel' : ''}`}>
          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <h4 className={`text-white ${isPixel ? 'text-[10px]' : 'font-semibold text-sm'}`}>
              8-Bit Web Audio Engine
            </h4>
            <p className={`text-neutral-400 leading-relaxed ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
              Suara musik chiptune asli & efek suara khas game retro dihasilkan langsung lewat oscillator browser tanpa file mp3 eksternal.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h4 className={`text-white ${isPixel ? 'text-[10px]' : 'font-semibold text-sm'}`}>
              Laptop Floating HUD
            </h4>
            <p className={`text-neutral-400 leading-relaxed ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
              Dynamic Island melayang secara natural di atas dashboard desktop laptop dengan bayangan glassmorphism dan lampu backlight.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Tv className="w-4 h-4" />
            </div>
            <h4 className={`text-white ${isPixel ? 'text-[10px]' : 'font-semibold text-sm'}`}>
              CRT Scanlines Shader
            </h4>
            <p className={`text-neutral-400 leading-relaxed ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
              Efek scanline tabung CRT retro otentik yang dapat dihidup/matikan secara instan untuk suasana arcade nostalgia.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-neutral-500 flex flex-col items-center gap-2">
        <p>Dynamic Island Pro • Crafted with React, Vite, Tailwind CSS & Web Audio API.</p>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <IslandProvider>
      <IslandAppContent />
    </IslandProvider>
  );
}
