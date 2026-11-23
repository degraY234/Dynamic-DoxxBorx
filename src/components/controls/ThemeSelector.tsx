import React from 'react';
import { Volume2, VolumeX, Smartphone, Monitor, Palette, Sparkles } from 'lucide-react';
import { useIslandContext } from '../dynamic-island/IslandController';
import { ThemeStyle, WallpaperStyle } from '../../types/island';

export const ThemeSelector: React.FC = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaper,
    deviceFrame,
    setDeviceFrame,
    soundEnabled,
    setSoundEnabled,
  } = useIslandContext();

  const themes: { id: ThemeStyle; label: string; dotColor: string }[] = [
    { id: 'ios-dark', label: 'iOS 18 Dark', dotColor: '#000000' },
    { id: 'pure-black', label: 'OLED Black', dotColor: '#050505' },
    { id: 'glass-frost', label: 'Glass Frost', dotColor: '#3b82f6' },
    { id: 'cyberpunk', label: 'Cyberpunk', dotColor: '#06b6d4' },
    { id: 'titanium', label: 'Titanium Gray', dotColor: '#71717a' },
  ];

  const wallpapers: { id: WallpaperStyle; label: string; preview: string }[] = [
    { id: 'liquid', label: 'iOS 18 Liquid', preview: 'from-blue-600 via-indigo-950 to-black' },
    { id: 'aurora', label: 'Northern Aurora', preview: 'from-emerald-900 via-teal-950 to-black' },
    { id: 'midnight', label: 'Midnight Deep', preview: 'from-slate-900 via-neutral-950 to-black' },
    { id: 'cyber', label: 'Cyber Grid', preview: 'from-purple-950 via-pink-950 to-black' },
    { id: 'gradient', label: 'Sunset Glow', preview: 'from-amber-900 via-rose-950 to-black' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel shadow-xl text-neutral-300">
      {/* Theme style buttons */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-neutral-400 flex items-center gap-1.5 mr-1">
          <Palette className="w-3.5 h-3.5 text-blue-400" />
          Theme:
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
                theme === t.id
                  ? 'bg-white text-black shadow-md shadow-white/10 font-semibold'
                  : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full border border-white/20"
                style={{ backgroundColor: t.dotColor }}
              />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wallpapers & Display toggles */}
      <div className="flex items-center gap-3">
        {/* Wallpaper Picker */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-neutral-400 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Background:
          </span>
          <div className="flex items-center gap-1">
            {wallpapers.map((wp) => (
              <button
                key={wp.id}
                onClick={() => setWallpaper(wp.id)}
                title={wp.label}
                className={`w-6 h-6 rounded-full bg-gradient-to-tr ${
                  wp.preview
                } transition-all border-2 ${
                  wallpaper === wp.id
                    ? 'border-white scale-110 shadow-md'
                    : 'border-white/20 opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="h-4 w-px bg-white/10" />

        {/* Device Frame Toggle */}
        <button
          onClick={() => setDeviceFrame(!deviceFrame)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
            deviceFrame
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700'
          }`}
          title="Toggle iPhone 16 Frame vs Floating Mode"
        >
          {deviceFrame ? (
            <>
              <Smartphone className="w-3.5 h-3.5" />
              <span>Phone Frame</span>
            </>
          ) : (
            <>
              <Monitor className="w-3.5 h-3.5" />
              <span>Floating Island</span>
            </>
          )}
        </button>

        {/* Sound FX Toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-full transition-all text-xs flex items-center justify-center ${
            soundEnabled
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-neutral-800 text-neutral-500 border border-white/5 hover:text-neutral-300'
          }`}
          title={soundEnabled ? 'Haptic Sound Enabled' : 'Sound Muted'}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};
