import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { chiptuneEngine } from '../../utils/chiptuneEngine';

interface WaveformProps {
  isPlaying: boolean;
  color?: string;
  barCount?: number;
  isPixel?: boolean;
}

export const Waveform: React.FC<WaveformProps> = ({
  isPlaying,
  color = '#38BDF8',
  barCount = 5,
  isPixel = false,
}) => {
  const [freqBars, setFreqBars] = useState<number[]>(new Array(barCount).fill(4));

  useEffect(() => {
    if (!isPlaying) {
      setFreqBars(new Array(barCount).fill(3));
      return;
    }

    let animId: number;
    let tick = 0;
    const update = () => {
      tick += 0.14;
      const data = chiptuneEngine.getFrequencyData();
      const hasChiptuneSignal = data && data.some((v) => v > 0);
      if (hasChiptuneSignal) {
        const step = Math.max(1, Math.floor(data.length / barCount));
        const newBars = Array.from({ length: barCount }).map((_, i) => {
          const val = data[i * step] || 0;
          return Math.max(4, Math.min(22, Math.round((val / 255) * 20) + 4));
        });
        setFreqBars(newBars);
      } else {
        // Organic dynamic audio spectrum animation for live streams
        const newBars = Array.from({ length: barCount }).map((_, i) => {
          const wave1 = Math.sin(tick + i * 1.15) * 0.5 + 0.5;
          const wave2 = Math.cos(tick * 1.4 - i * 0.85) * 0.5 + 0.5;
          const combined = (wave1 * 0.6 + wave2 * 0.4);
          return Math.max(5, Math.min(22, Math.round(combined * 17) + 5));
        });
        setFreqBars(newBars);
      }
      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, barCount]);

  if (isPixel) {
    return (
      <div className="flex items-end gap-[3px] h-6 px-1">
        {freqBars.map((height, i) => (
          <div
            key={i}
            className="w-[4px] bg-emerald-400 border border-black transition-all duration-75"
            style={{
              height: `${Math.max(4, Math.round(height / 4) * 4)}px`,
              backgroundColor: color,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-[2.5px] h-5 px-1">
      {freqBars.map((height, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full"
          style={{ backgroundColor: color }}
          animate={{ height }}
          transition={{ duration: 0.08, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
};
