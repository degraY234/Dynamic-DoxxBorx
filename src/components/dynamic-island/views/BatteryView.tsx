import React from 'react';
import { motion } from 'framer-motion';
import { Zap, BatteryCharging, Smartphone } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const BatteryView: React.FC = () => {
  const { battery, isExpanded } = useIslandContext();

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <Zap className="w-3.5 h-3.5 fill-current" />
        </div>
        <div className="flex items-center gap-1 font-mono text-xs font-semibold text-emerald-400">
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
    <div className="w-full flex flex-col justify-between p-5 text-white select-none">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-emerald-400">
            <BatteryCharging className="w-4 h-4" />
            <span className="text-xs font-medium uppercase tracking-wide">
              {battery.isCharging ? 'Fast Charging' : 'Battery Status'}
            </span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white mt-1">
            {battery.deviceName}
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            {battery.isCharging ? 'MagSafe 15W connected' : 'On battery power'}
          </p>
        </div>

        {/* Big Neon Battery Gauge */}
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
              strokeLinecap="round"
              className="drop-shadow-[0_0_10px_#10b981]"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </svg>

          <div className="absolute flex flex-col items-center">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400 fill-current" />
            </motion.div>
            <span className="font-mono text-sm font-bold text-white mt-0.5">
              {battery.level}%
            </span>
          </div>
        </div>
      </div>

      {/* Charging stats footer */}
      <div className="mt-4 flex items-center justify-between pt-2.5 border-t border-white/10 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <Smartphone className="w-3.5 h-3.5 text-neutral-400" />
          <span>Optimized Battery Charging</span>
        </div>
        <span className="text-emerald-400 font-medium">92% in 18 min</span>
      </div>
    </div>
  );
};
