import React from 'react';
import { motion } from 'framer-motion';
import { Timer, Play, Pause, RotateCcw, Plus } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const TimerView: React.FC = () => {
  const { timer, startTimer, pauseTimer, resetTimer, isExpanded } = useIslandContext();

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progress =
    timer.initialSeconds > 0
      ? (timer.remainingSeconds / timer.initialSeconds)
      : 0;

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
        <div className="flex items-center gap-1.5 text-amber-500">
          <Timer className="w-4 h-4" />
        </div>
        <div className="flex items-center gap-1 font-mono text-xs font-semibold text-amber-400">
          <span>{formatTimer(timer.remainingSeconds)}</span>
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="w-full flex flex-col justify-between p-5 text-white select-none">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Timer className="w-4 h-4" />
            <span className="text-xs font-medium tracking-wide uppercase text-amber-400/90">
              {timer.label}
            </span>
          </div>
          <div className="text-3xl font-bold font-mono tracking-tight text-white mt-1">
            {formatTimer(timer.remainingSeconds)}
          </div>
        </div>

        {/* Circular Progress Indicator */}
        <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r={radius}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="6"
              fill="transparent"
            />
            <motion.circle
              cx="40"
              cy="40"
              r={radius}
              stroke="#F59E0B"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="drop-shadow-[0_0_8px_#f59e0b]"
              transition={{ ease: 'linear' }}
            />
          </svg>
          <div className="absolute font-mono text-xs font-semibold text-neutral-300">
            {Math.round(progress * 100)}%
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="mt-5 flex items-center justify-between gap-3 pt-2 border-t border-white/10">
        <button
          onClick={resetTimer}
          className="flex items-center gap-1 px-3.5 py-2 rounded-full bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 text-xs font-medium transition-all active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => startTimer(timer.remainingSeconds + 60)}
            className="flex items-center gap-1 px-3 py-2 rounded-full bg-neutral-800 text-amber-400 hover:bg-neutral-700 text-xs font-medium transition-all active:scale-95"
            title="Add 1 minute"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>1m</span>
          </button>

          {timer.isRunning ? (
            <button
              onClick={pauseTimer}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 text-black font-semibold text-xs transition-all shadow-md shadow-amber-500/20 hover:bg-amber-400 active:scale-95"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={() => startTimer()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 text-black font-semibold text-xs transition-all shadow-md shadow-amber-500/20 hover:bg-amber-400 active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
