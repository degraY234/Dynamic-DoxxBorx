import React from 'react';
import { motion } from 'framer-motion';

export const IdleView: React.FC = () => {
  return (
    <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
      {/* Front camera lens & ambient light sensor mimic */}
      <div className="flex items-center gap-2">
        <div className="relative w-3.5 h-3.5 rounded-full bg-neutral-900 flex items-center justify-center border border-neutral-800/80 shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-950/70 border border-blue-400/20 shadow-sm" />
          <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 rounded-full bg-blue-300/60" />
        </div>
      </div>

      {/* Subtle indicator dot (mic / camera privacy) */}
      <div className="flex items-center gap-1.5">
        <motion.div
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]"
        />
        <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-800" />
      </div>
    </div>
  );
};
