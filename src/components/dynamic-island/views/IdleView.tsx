import React from 'react';
import { motion } from 'framer-motion';
import { useIslandContext } from '../IslandController';

export const IdleView: React.FC = () => {
  const { theme, music } = useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  if (isPixel) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none font-pixel text-[9px] bg-gradient-to-r from-pink-500/10 via-transparent to-cyan-500/10">
        {/* Retro 8-Bit Pixel Character / Camera Eyes */}
        <div className="flex items-center gap-1.5">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-xs bg-pink-500 shadow-[0_0_6px_#ec4899] animate-pulse" />
            <div className="w-2 h-2 rounded-xs bg-cyan-400 shadow-[0_0_6px_#22d3ee] animate-pulse" />
          </div>
          <span className="text-cyan-300 ml-1 text-[8px] tracking-wider">ISLAND</span>
        </div>

        {/* Blinking 8-Bit Power Status LED */}
        <div className="flex items-center gap-1.5">
          <span className="text-[7px] text-pink-300">{music.isPlaying ? 'PLAY' : 'READY'}</span>
          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between w-full h-full px-3.5 select-none bg-gradient-to-r from-cyan-500/5 via-transparent to-pink-500/5">
      {/* Front camera lens & ambient light sensor mimic */}
      <div className="flex items-center gap-2">
        <div className="relative w-4 h-4 rounded-full bg-neutral-950 flex items-center justify-center border border-white/15 shadow-inner">
          <div className="w-2 h-2 rounded-full bg-indigo-950/90 border border-cyan-400/30 shadow-sm" />
          <div className="absolute top-0.5 right-1 w-0.5 h-0.5 rounded-full bg-cyan-300/80" />
        </div>
      </div>

      {/* Subtle indicator dot */}
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.1, 0.95] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"
        />
        <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-white/10" />
      </div>
    </div>
  );
};
