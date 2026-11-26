import React from 'react';
import { motion } from 'framer-motion';
import { Timer, Play, Pause, RotateCcw, Plus, Music, Minimize2 } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const TimerView: React.FC = () => {
  const { timer, startTimer, pauseTimer, resetTimer, isExpanded, setIsExpanded, setMode, theme, audio } =
    useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progress =
    timer.initialSeconds > 0
      ? timer.remainingSeconds / timer.initialSeconds
      : 0;

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className={`flex items-center justify-between w-full h-full px-3.5 select-none ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-2 text-amber-400">
          <Timer className="w-3.5 h-3.5 animate-pulse" />
          <span className="text-[10px] text-neutral-300 font-medium">Timer</span>
        </div>
        <div className={`flex items-center gap-1 font-mono font-bold text-amber-400 ${isPixel ? 'text-[9px]' : 'text-xs'}`}>
          <span>{formatTimer(timer.remainingSeconds)}</span>
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className={`relative w-full h-full flex flex-col justify-between p-4 px-5 text-white select-none overflow-hidden ${isPixel ? 'font-pixel' : ''}`}>
      {/* Ambient background glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-pink-500/10 blur-2xl pointer-events-none" />

      {/* Top Bar: Mode Switch & Minimize */}
      <div className="relative z-10 flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[9px] font-bold flex items-center gap-1">
            <Timer className="w-3 h-3" />
            <span>FOCUS TIMER</span>
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              audio.playPixelClick();
              setMode('music');
            }}
            className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/40 text-neutral-300 hover:text-pink-300 text-[9px] flex items-center gap-1 transition-all"
          >
            <Music className="w-2.5 h-2.5" />
            <span>Ke Musik</span>
          </button>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            audio.playPixelClick();
            setIsExpanded(false);
          }}
          title="Kecilkan Island"
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-amber-400 transition-all"
        >
          <Minimize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Countdown & Ring */}
      <div className="relative z-10 flex items-center justify-between my-auto py-1">
        <div className="flex flex-col">
          <div className={`font-mono tracking-tight text-white drop-shadow-[0_2px_12px_rgba(245,158,11,0.35)] ${isPixel ? 'text-2xl text-amber-400 font-arcade text-4xl' : 'text-4xl font-extrabold'}`}>
            {formatTimer(timer.remainingSeconds)}
          </div>
          <span className={`text-neutral-400 mt-0.5 flex items-center gap-1.5 ${isPixel ? 'text-[7px]' : 'text-[10px]'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${timer.isRunning ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
            {timer.isRunning ? 'COUNTDOWN AKTIF' : 'DIJEDA (PAUSED)'}
          </span>
        </div>

        {/* Circular SVG Progress Gauge */}
        <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
            <circle
              cx="36"
              cy="36"
              r={radius}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="5"
              fill="transparent"
            />
            <motion.circle
              cx="36"
              cy="36"
              r={radius}
              stroke="#F59E0B"
              strokeWidth="5"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="drop-shadow-[0_0_8px_#f59e0b]"
              transition={{ ease: 'linear' }}
            />
          </svg>
          <div className="absolute font-mono text-[10px] font-bold text-amber-300">
            {Math.round(progress * 100)}%
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
        <button
          onClick={resetTimer}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-neutral-300 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 text-[9px] font-medium transition-all active:scale-95"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => startTimer(timer.remainingSeconds + 60)}
            className="px-2.5 py-1.5 rounded-lg flex items-center gap-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 text-[9px] font-medium transition-all active:scale-95"
          >
            <Plus className="w-3 h-3" />
            <span>+1m</span>
          </button>

          {timer.isRunning ? (
            <button
              onClick={pauseTimer}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold flex items-center gap-1 text-[9px] shadow-[0_0_15px_rgba(245,158,11,0.4)] hover:brightness-110 transition-all active:scale-95"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={() => startTimer()}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-bold flex items-center gap-1 text-[9px] shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:brightness-110 transition-all active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mulai</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
