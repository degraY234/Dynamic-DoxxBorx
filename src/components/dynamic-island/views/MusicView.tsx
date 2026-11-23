import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, Heart, Volume2 } from 'lucide-react';
import { useIslandContext } from '../IslandController';
import { Waveform } from '../../ui/Waveform';

export const MusicView: React.FC = () => {
  const { music, togglePlayPause, skipTrack, seekTrack, isExpanded } = useIslandContext();
  const [isLiked, setIsLiked] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressRatio = music.duration > 0 ? music.currentTime / music.duration : 0;

  // COMPACT VIEW (Inside the collapsed pill)
  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3 select-none">
        <div className="flex items-center gap-2">
          <motion.img
            layoutId="album-art"
            src={music.albumArt}
            alt={music.title}
            className="w-6 h-6 rounded-md object-cover shadow-sm border border-white/10"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Waveform isPlaying={music.isPlaying} color="#ec4899" barCount={4} />
        </div>
      </div>
    );
  }

  // EXPANDED VIEW (Full player card)
  return (
    <div className="w-full flex flex-col justify-between p-5 text-white select-none">
      {/* Top track details */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <motion.div
            layoutId="album-art"
            className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden shadow-lg border border-white/10"
          >
            <img
              src={music.albumArt}
              alt={music.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </motion.div>

          <div className="flex flex-col min-w-0">
            <h4 className="font-semibold text-base leading-snug truncate tracking-tight text-white">
              {music.title}
            </h4>
            <p className="text-xs text-neutral-400 truncate tracking-normal font-medium">
              {music.artist}
            </p>
            <span className="text-[10px] text-neutral-500 font-mono mt-0.5 flex items-center gap-1">
              <Volume2 className="w-3 h-3 text-pink-400" />
              AirPods Max
            </span>
          </div>
        </div>

        {/* Live animated waveform visualizer */}
        <div className="shrink-0 flex items-center pr-1">
          <Waveform isPlaying={music.isPlaying} color="#ec4899" barCount={5} />
        </div>
      </div>

      {/* Interactive Progress Bar */}
      <div className="mt-4 flex flex-col gap-1.5">
        <div
          className="relative w-full h-2 bg-neutral-800/80 rounded-full cursor-pointer overflow-hidden group"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newRatio = Math.max(0, Math.min(1, clickX / rect.width));
            seekTrack(newRatio);
          }}
        >
          <motion.div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"
            style={{ width: `${progressRatio * 100}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>

        <div className="flex justify-between items-center text-[11px] font-mono text-neutral-400 px-0.5">
          <span>{formatTime(music.currentTime)}</span>
          <span>-{formatTime(Math.max(0, music.duration - music.currentTime))}</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="mt-2.5 flex items-center justify-between px-2">
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="text-neutral-400 hover:text-pink-400 transition-colors p-1.5 rounded-full hover:bg-white/5 active:scale-90"
        >
          <Heart
            className={`w-4 h-4 transition-all ${
              isLiked ? 'fill-pink-500 text-pink-500 scale-110' : ''
            }`}
          />
        </button>

        <div className="flex items-center gap-5">
          <button
            onClick={() => skipTrack('prev')}
            className="text-neutral-300 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full active:scale-90"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button
            onClick={togglePlayPause}
            className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-all shadow-md active:scale-90"
          >
            {music.isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={() => skipTrack('next')}
            className="text-neutral-300 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full active:scale-90"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>

        <div className="w-7 h-7 flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-pink-500/80 shadow-[0_0_8px_#ec4899]" />
        </div>
      </div>
    </div>
  );
};
