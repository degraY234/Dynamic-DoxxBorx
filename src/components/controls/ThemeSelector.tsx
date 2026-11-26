import React from 'react';
import { Volume2, VolumeX, Smartphone, Laptop, Gamepad2, Palette, Tv, Layers, Cat } from 'lucide-react';
import { useIslandContext } from '../dynamic-island/IslandController';
import { ThemeStyle, CatVariant, WallpaperStyle, DisplayMode } from '../../types/island';

export const ThemeSelector: React.FC = () => {
  const {
    theme,
    setTheme,
    catVariant,
    setCatVariant,
    wallpaper,
    setWallpaper,
    displayMode,
    setDisplayMode,
    soundEnabled,
    setSoundEnabled,
    crtScanlines,
    setCrtScanlines,
    audio,
  } = useIslandContext();

  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const themes: { id: ThemeStyle; label: string; dotColor: string }[] = [
    { id: 'pixel-arcade', label: 'Neon Arcade 👾', dotColor: '#ec4899' },
    { id: 'cyberpunk', label: 'Cyberpunk ⚡', dotColor: '#06b6d4' },
    { id: 'sakura-pink', label: 'Sakura Pink 🌸', dotColor: '#f472b6' },
    { id: 'emerald-matrix', label: 'Emerald Matrix 💚', dotColor: '#10b981' },
    { id: 'sunset-gold', label: 'Sunset Gold 🌅', dotColor: '#f59e0b' },
    { id: 'arctic-neon', label: 'Arctic Neon ❄️', dotColor: '#38bdf8' },
    { id: 'ios-dark', label: 'iOS 18 Dark 📱', dotColor: '#3b82f6' },
    { id: 'glass-frost', label: 'Glass Frost 💎', dotColor: '#ffffff' },
    { id: 'pure-black', label: 'OLED Black 🖤', dotColor: '#050505' },
    { id: 'titanium', label: 'Titanium Gray', dotColor: '#71717a' },
    { id: 'pixel-gameboy', label: 'GameBoy DMG 🎮', dotColor: '#8bac0f' },
  ];

  const cats: { id: CatVariant; label: string }[] = [
    { id: 'cyber-neko', label: '👾 Cyber Neko' },
    { id: 'black-void', label: '🐈‍⬛ Kuro Void' },
    { id: 'calico-lucky', label: '🐾 Miko Calico' },
    { id: 'orange-tabby', label: '🐱 Oyen Tabby' },
    { id: 'sakura-mochii', label: '🌸 Sakura Mochi' },
    { id: 'white-snow', label: '❄️ Shiro Snow' },
  ];

  const wallpapers: { id: WallpaperStyle; label: string; preview: string }[] = [
    { id: 'pixel-grid', label: 'Retro 8-Bit Grid', preview: 'from-purple-950 via-slate-950 to-black' },
    { id: 'synthwave', label: 'Neon Synthwave', preview: 'from-fuchsia-950 via-indigo-950 to-black' },
    { id: 'liquid', label: 'iOS 18 Liquid', preview: 'from-blue-600 via-indigo-950 to-black' },
    { id: 'aurora', label: 'Northern Aurora', preview: 'from-emerald-900 via-teal-950 to-black' },
    { id: 'midnight', label: 'Midnight Deep', preview: 'from-slate-900 via-neutral-950 to-black' },
  ];

  const displayModes: { id: DisplayMode; label: string; icon: React.ReactNode }[] = [
    { id: 'desktop-hud', label: '🖥️ Dashboard Laptop Asli', icon: <Laptop className="w-3.5 h-3.5" /> },
    { id: 'laptop', label: 'Laptop Mockup', icon: <Laptop className="w-3.5 h-3.5" /> },
    { id: 'floating', label: 'Floating Notch', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'phone', label: 'iPhone Frame', icon: <Smartphone className="w-3.5 h-3.5" /> },
    { id: 'retro-console', label: 'GameBoy DMG', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className={`flex flex-col gap-4 p-5 rounded-2xl glass-panel shadow-2xl text-neutral-300 border border-white/10 ${isPixel ? 'font-pixel' : ''}`}>
      {/* Row 1: Themes & Sound / CRT toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`flex items-center gap-1.5 text-neutral-400 mr-1 ${isPixel ? 'text-[9px] text-pink-400' : 'text-xs font-semibold'}`}>
            <Palette className="w-3.5 h-3.5 text-pink-400" />
            THEME:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {themes.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    audio.playPixelCoin();
                    setTheme(t.id);
                  }}
                  className={`px-3 py-1.5 transition-all flex items-center gap-1.5 ${
                    isPixel
                      ? active
                        ? 'bg-pink-500 text-black border-2 border-black shadow-[2px_2px_0_#000] text-[8px]'
                        : 'bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white text-[8px]'
                      : active
                      ? 'rounded-full bg-white text-black font-semibold shadow-md text-xs'
                      : 'rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 text-xs'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full border border-black/30 shrink-0"
                    style={{ backgroundColor: t.dotColor }}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SFX and CRT Toggles */}
        <div className="flex items-center gap-2">
          {/* CRT Scanline Toggle */}
          <button
            onClick={() => {
              audio.playPixelClick();
              setCrtScanlines(!crtScanlines);
            }}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-all ${
              crtScanlines
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-neutral-800 text-neutral-400 hover:text-white'
            } ${isPixel ? 'text-[8px] border border-black' : 'rounded-full text-xs'}`}
            title="Toggle Retro CRT Scanline Shader"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>CRT {crtScanlines ? 'ON' : 'OFF'}</span>
          </button>

          {/* Sound Mute/Unmute */}
          <button
            onClick={() => {
              audio.playPixelClick();
              setSoundEnabled(!soundEnabled);
            }}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-all ${
              soundEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-red-500/20 text-red-300 border border-red-500/40'
            } ${isPixel ? 'text-[8px] border border-black' : 'rounded-full text-xs'}`}
            title="Toggle All Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>SFX {soundEnabled ? 'ON' : 'MUTE'}</span>
          </button>
        </div>
      </div>

      {/* Row 1.5: Cat Character Picker */}
      <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-white/10">
        <span className={`flex items-center gap-1.5 text-neutral-400 mr-1 ${isPixel ? 'text-[9px] text-cyan-300' : 'text-xs font-semibold'}`}>
          <Cat className="w-3.5 h-3.5 text-cyan-400" />
          CAT CHARACTER:
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {cats.map((c) => {
            const active = catVariant === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  audio.playPixelCoin();
                  setCatVariant(c.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs transition-all ${
                  active
                    ? 'bg-pink-500 text-black font-bold shadow-md'
                    : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Display Environment & Wallpaper Pickers */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Display Environment Modes */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-neutral-400 mr-1 ${isPixel ? 'text-[8px] text-cyan-300' : 'text-xs font-semibold'}`}>
            DISPLAY MODE:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {displayModes.map((dm) => {
              const active = displayMode === dm.id;
              return (
                <button
                  key={dm.id}
                  onClick={() => {
                    audio.playPixelPowerUp();
                    setDisplayMode(dm.id);
                  }}
                  className={`px-3 py-1.5 flex items-center gap-1.5 transition-all ${
                    isPixel
                      ? active
                        ? 'bg-cyan-400 text-black border-2 border-black shadow-[2px_2px_0_#000] text-[8px]'
                        : 'bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white text-[8px]'
                      : active
                      ? 'rounded-full bg-blue-600 text-white shadow-md text-xs font-medium'
                      : 'rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 text-xs'
                  }`}
                >
                  {dm.icon}
                  <span>{dm.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wallpaper Picker */}
        <div className="flex items-center gap-2">
          <span className={`text-neutral-400 mr-1 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
            BG:
          </span>
          <div className="flex items-center gap-1.5">
            {wallpapers.map((wp) => (
              <button
                key={wp.id}
                onClick={() => {
                  audio.playPixelClick();
                  setWallpaper(wp.id);
                }}
                title={wp.label}
                className={`w-6 h-6 rounded-full bg-gradient-to-tr ${wp.preview} transition-all border-2 ${
                  wallpaper === wp.id
                    ? 'border-pink-500 scale-125 shadow-md shadow-pink-500/50'
                    : 'border-white/20 opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
