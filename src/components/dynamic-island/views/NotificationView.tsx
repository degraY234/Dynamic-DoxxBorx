import React from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, Headphones, Lock, Trophy, Sparkles } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const NotificationView: React.FC = () => {
  const { notification, isExpanded, theme } = useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const renderIcon = () => {
    switch (notification.iconType) {
      case 'silent-on':
        return <BellOff className="w-4 h-4 text-red-400" />;
      case 'silent-off':
        return <Bell className="w-4 h-4 text-neutral-200" />;
      case 'faceid':
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
      case 'airpods':
        return <Headphones className="w-4 h-4 text-white" />;
      case 'lock':
        return <Lock className="w-4 h-4 text-amber-400" />;
      case 'success':
      default:
        return <Trophy className="w-4 h-4 text-amber-300" />;
    }
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className={`flex items-center justify-between w-full h-full px-3.5 select-none ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-2">
          {renderIcon()}
          <span className={`truncate ${isPixel ? 'text-[8px] text-yellow-300' : 'text-xs font-semibold text-white'}`}>
            {notification.title}
          </span>
        </div>
        {notification.message && (
          <span className={`font-mono text-neutral-400 ${isPixel ? 'text-[7px]' : 'text-xs'}`}>
            {notification.message}
          </span>
        )}
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className={`w-full flex items-center justify-between p-4 px-6 text-white select-none ${isPixel ? 'font-pixel' : ''}`}>
      <div className="flex items-center gap-3.5 min-w-0">
        <motion.div
          animate={{ scale: [0.8, 1.15, 1] }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className={`w-10 h-10 flex items-center justify-center shrink-0 ${
            isPixel
              ? 'border-2 border-black bg-pink-500/20 shadow-[2px_2px_0_#000]'
              : 'rounded-full bg-white/10 border border-white/10'
          }`}
        >
          {renderIcon()}
        </motion.div>

        <div className="flex flex-col min-w-0">
          <h4 className={`leading-snug truncate ${isPixel ? 'text-[10px] text-yellow-300' : 'font-semibold text-sm'}`}>
            {notification.title}
          </h4>
          {notification.message && (
            <p className={`truncate mt-0.5 ${isPixel ? 'text-[8px] text-cyan-300 font-arcade text-sm' : 'text-xs text-neutral-400'}`}>
              {notification.message}
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0 flex items-center">
        <div
          className={`w-3 h-3 ${isPixel ? 'border border-black' : 'rounded-full'}`}
          style={{ backgroundColor: notification.accentColor || '#10b981' }}
        />
      </div>
    </div>
  );
};
