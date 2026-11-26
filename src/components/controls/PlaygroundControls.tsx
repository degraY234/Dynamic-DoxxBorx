import React from 'react';
import {
  Music,
  Timer,
  Minimize2,
  Maximize2,
  Sparkles,
  Gamepad2,
} from 'lucide-react';
import { useIslandContext } from '../dynamic-island/IslandController';
import { IslandMode } from '../../types/island';

export const PlaygroundControls: React.FC = () => {
  const {
    mode,
    setMode,
    isExpanded,
    setIsExpanded,
    theme,
    audio,
  } = useIslandContext();

  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const modes: { id: IslandMode; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'idle', label: 'Idle Notch', icon: <Minimize2 className="w-4 h-4" />, color: 'text-neutral-400' },
    { id: 'music', label: 'Music Stream & Synth', icon: <Music className="w-4 h-4" />, color: 'text-pink-400' },
    { id: 'timer', label: 'Arcade Timer', icon: <Timer className="w-4 h-4" />, color: 'text-amber-400' },
  ];

  return (
    <div className={`w-full flex flex-col gap-6 p-6 rounded-3xl glass-panel shadow-2xl text-white ${isPixel ? 'font-pixel' : ''}`}>
      {/* Title & Quick Expansion Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <h3 className={`font-bold tracking-tight flex items-center gap-2 ${isPixel ? 'text-xs text-pink-400' : 'text-lg'}`}>
            <Sparkles className="w-5 h-5 text-cyan-400" />
            Dynamic Island Controller
          </h3>
          <p className={`text-neutral-400 mt-1 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
            Interactive Widgets, Real Chiptune Audio Synth, and Retro SFX Soundboard.
          </p>
        </div>

        <button
          onClick={() => {
            audio.playPixelClick();
            setIsExpanded(!isExpanded);
          }}
          className={`flex items-center gap-2 px-4 py-2 transition-all ${
            isPixel
              ? 'border-2 border-black bg-neutral-900 shadow-[2px_2px_0_#000] active:translate-y-1 text-[8px]'
              : 'rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold uppercase active:scale-95 border border-white/10'
          }`}
        >
          {isExpanded ? (
            <>
              <Minimize2 className="w-4 h-4 text-amber-400" />
              <span>COLLAPSE ISLAND</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4 text-emerald-400" />
              <span>EXPAND ISLAND</span>
            </>
          )}
        </button>
      </div>

      {/* 8-Bit Pixel Game SFX Soundboard */}
      <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-black/40 border border-white/5">
        <div className="flex items-center justify-between">
          <span className={`flex items-center gap-1.5 text-pink-400 font-semibold tracking-wider uppercase ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
            <Gamepad2 className="w-4 h-4 text-pink-400" />
            8-Bit Pixel Game Soundboard (Test Sound Effects)
          </span>
          <span className="text-[9px] text-cyan-300 font-mono">WEB AUDIO SYNTH</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mt-1">
          <button
            onClick={() => audio.playPixelCoin()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>🪙 Coin (+100)</span>
          </button>

          <button
            onClick={() => audio.playPixelLaser()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>⚡ Laser Zap</span>
          </button>

          <button
            onClick={() => audio.playPixelPowerUp()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>🍄 1-UP / Power</span>
          </button>

          <button
            onClick={() => audio.playPixelJump()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>🦘 Retro Jump</span>
          </button>

          <button
            onClick={() => audio.playPixelVictory()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>🏆 Victory Jingle</span>
          </button>

          <button
            onClick={() => audio.playPixelSelect()}
            className={`p-2.5 flex items-center justify-center gap-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 transition-all ${
              isPixel ? 'border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-[8px]' : 'rounded-xl text-xs'
            }`}
          >
            <span>🎯 Cursor Select</span>
          </button>
        </div>
      </div>

      {/* Mode Switches */}
      <div className="flex flex-col gap-2.5">
        <span className={`font-semibold text-neutral-400 tracking-wider uppercase ${isPixel ? 'text-[8px] text-cyan-300' : 'text-xs'}`}>
          Active Island Widgets
        </span>
        <div className="grid grid-cols-3 gap-2">
          {modes.map((m) => {
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex flex-col items-center justify-center p-3 border transition-all text-center gap-2 ${
                  isPixel
                    ? isActive
                      ? 'bg-pink-500 text-black border-2 border-black shadow-[3px_3px_0_#000] text-[8px]'
                      : 'bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white shadow-[2px_2px_0_#000] text-[8px]'
                    : isActive
                    ? 'rounded-2xl bg-blue-600/30 border-blue-500/60 shadow-lg shadow-blue-500/10 scale-105'
                    : 'rounded-2xl bg-neutral-900/60 border-white/5 hover:border-white/15 hover:bg-neutral-800/70 text-neutral-400 hover:text-white'
                }`}
              >
                <div
                  className={`p-2 transition-colors ${
                    isPixel
                      ? isActive ? 'bg-black text-pink-400' : 'bg-neutral-800 text-neutral-300'
                      : isActive ? 'rounded-xl bg-blue-500 text-white' : 'rounded-xl bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {m.icon}
                </div>
                <span className="font-medium leading-none tracking-tight">
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
