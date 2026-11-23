import React from 'react';
import { motion } from 'framer-motion';

interface WaveformProps {
  isPlaying: boolean;
  color?: string;
  barCount?: number;
}

export const Waveform: React.FC<WaveformProps> = ({
  isPlaying,
  color = '#30D158',
  barCount = 4,
}) => {
  // Diverse animated heights
  const heights = [
    [4, 14, 8, 16],
    [10, 6, 16, 8],
    [14, 18, 6, 12],
    [6, 12, 18, 8],
    [12, 6, 14, 10],
  ];

  return (
    <div className="flex items-center gap-[2.5px] h-5 px-1">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[2.5px] rounded-full"
          style={{ backgroundColor: color }}
          animate={
            isPlaying
              ? {
                  height: heights[i % heights.length],
                }
              : { height: 3 }
          }
          transition={
            isPlaying
              ? {
                  duration: 0.8 + (i % 3) * 0.2,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                  delay: i * 0.12,
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
};
