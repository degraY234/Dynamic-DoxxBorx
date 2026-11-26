import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const BatteryView: React.FC = () => {
  const { battery, isExpanded, theme } = useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className={`flex items-center justify-between w-full h-full px-3.5 select-none ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <Zap className="w-3.5 h-3.5 fill-current" />
        </div>
        <div className={`flex items-center gap-1 font-mono font-semibold text-emerald-400 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
          <span>{battery.level}%</span>
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (battery.level / 100) * circumference;

  return (
    <div className={`w-full flex flex-col justify-between p-5 text-white select-none ${isPixel ? 'font-pixel' : ''}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-emerald-400">
            <Zap className="w-4 h-4 fill-current animate-bounce" />
            <span className={`tracking-wide uppercase ${isPixel ? 'text-[8px] text-emerald-300' : 'text-xs font-medium'}`}>
              {battery.isCharging ? 'HP RECHARGE / POWER' : 'BATTERY HEALTH'}
            </span>
          </div>
          <div className={`mt-1 text-white ${isPixel ? 'text-xs text-yellow-300' : 'text-2xl font-bold'}`}>
            {battery.deviceName}
          </div>
          <p className={`text-neutral-400 mt-1 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
            {battery.isCharging ? 'USB-C 100W HYPER CHARGE' : 'DISCHARGING'}
          </p>

          {/* 8-bit Stepped HP Bar */}
          <div className="mt-3 w-48">
            <div className="flex justify-between text-[8px] mb-1 text-neutral-300">
              <span>HP / POWER</span>
              <span className="text-emerald-400">{battery.level}%</span>
            </div>
            <div className={`w-full h-3.5 bg-black border-2 border-neutral-700 overflow-hidden ${isPixel ? 'rounded-none' : 'rounded-full'}`}>
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${battery.level}%` }}
              />
            </div>
          </div>
        </div>

        {/* Neon Battery Ring Gauge */}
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
              stroke="#10B981"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap={isPixel ? 'square' : 'round'}
              className="drop-shadow-[0_0_8px_#10b981]"
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </svg>
          <div className={`absolute flex flex-col items-center justify-center font-mono ${isPixel ? 'font-arcade text-lg' : 'text-sm font-bold'} text-emerald-400`}>
            <span>{battery.level}%</span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] text-neutral-400 border-t border-white/10 pt-2">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Optimal Health: 100%
        </span>
        <span className="text-cyan-400 font-mono">STATUS: MAX CAPACITY</span>
      </div>
    </div>
  );
};
