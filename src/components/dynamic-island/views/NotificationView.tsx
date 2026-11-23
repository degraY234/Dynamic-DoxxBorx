import React from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, CheckCircle2, Headphones, Lock } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const NotificationView: React.FC = () => {
  const { notification, isExpanded } = useIslandContext();

  const renderIcon = () => {
    switch (notification.iconType) {
      case 'silent-on':
        return <BellOff className="w-4 h-4 text-red-400" />;
      case 'silent-off':
        return <Bell className="w-4 h-4 text-neutral-200" />;
      case 'faceid':
        return (
          <div className="w-4 h-4 border-2 border-blue-400 rounded-sm flex items-center justify-center p-0.5">
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
          </div>
        );
      case 'airpods':
        return <Headphones className="w-4 h-4 text-white" />;
      case 'lock':
        return <Lock className="w-4 h-4 text-amber-400" />;
      case 'success':
      default:
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
        <div className="flex items-center gap-2">
          {renderIcon()}
          <span className="text-xs font-semibold text-white tracking-tight">
            {notification.title}
          </span>
        </div>
        {notification.message && (
          <span className="text-xs font-mono text-neutral-400">
            {notification.message}
          </span>
        )}
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className="w-full flex items-center justify-between p-4 px-6 text-white select-none">
      <div className="flex items-center gap-3.5 min-w-0">
        <motion.div
          animate={{ scale: [0.8, 1.1, 1] }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10 shrink-0"
        >
          {renderIcon()}
        </motion.div>

        <div className="flex flex-col min-w-0">
          <h4 className="font-semibold text-sm leading-snug tracking-tight text-white">
            {notification.title}
          </h4>
          {notification.message && (
            <p className="text-xs text-neutral-400 truncate mt-0.5">
              {notification.message}
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0 flex items-center">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: notification.accentColor || '#10b981' }}
        />
      </div>
    </div>
  );
};
