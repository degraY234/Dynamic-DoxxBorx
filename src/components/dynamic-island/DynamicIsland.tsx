import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useIslandContext } from './IslandController';
import { IdleView } from './views/IdleView';
import { MusicView } from './views/MusicView';
import { CallView } from './views/CallView';
import { TimerView } from './views/TimerView';
import { BatteryView } from './views/BatteryView';
import { AirDropView } from './views/AirDropView';
import { NotificationView } from './views/NotificationView';

export const DynamicIsland: React.FC = () => {
  const {
    mode,
    setMode,
    isExpanded,
    setIsExpanded,
    springConfig,
    theme,
  } = useIslandContext();

  const containerRef = useRef<HTMLDivElement>(null);

  // Determine size classes and styles based on state
  const getIslandDimensions = () => {
    if (!isExpanded) {
      if (mode === 'idle') {
        return {
          width: 124,
          height: 36,
          borderRadius: 24,
        };
      }
      // Compact active state (music, call, timer, etc.)
      return {
        width: 210,
        height: 36,
        borderRadius: 24,
      };
    }

    // Expanded views
    switch (mode) {
      case 'notification':
        return {
          width: 350,
          height: 76,
          borderRadius: 38,
        };
      case 'battery':
        return {
          width: 375,
          height: 175,
          borderRadius: 42,
        };
      case 'music':
        return {
          width: 380,
          height: 200,
          borderRadius: 44,
        };
      case 'call':
        return {
          width: 380,
          height: 195,
          borderRadius: 44,
        };
      case 'timer':
        return {
          width: 370,
          height: 180,
          borderRadius: 42,
        };
      case 'airdrop':
        return {
          width: 370,
          height: 185,
          borderRadius: 42,
        };
      case 'idle':
      default:
        return {
          width: 124,
          height: 36,
          borderRadius: 24,
        };
    }
  };

  const getThemeStyles = () => {
    switch (theme) {
      case 'pure-black':
        return 'bg-black text-white shadow-2xl border-none';
      case 'glass-frost':
        return 'bg-neutral-900/75 backdrop-blur-3xl text-white border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)]';
      case 'cyberpunk':
        return 'bg-neutral-950 text-white border border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.35)]';
      case 'titanium':
        return 'bg-neutral-900 text-white border border-neutral-700/80 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.2)]';
      case 'ios-dark':
      default:
        return 'bg-black text-white border border-white/[0.14] shadow-[0_25px_50px_-15px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.15)]';
    }
  };

  const currentDimensions = getIslandDimensions();

  const handleIslandClick = () => {
    if (mode === 'idle') {
      // clicking idle can trigger quick music view or cycle
      setMode('music');
      return;
    }
    // Toggle expand
    setIsExpanded((prev) => !prev);
  };

  const renderCurrentView = () => {
    switch (mode) {
      case 'music':
        return <MusicView key="music" />;
      case 'call':
        return <CallView key="call" />;
      case 'timer':
        return <TimerView key="timer" />;
      case 'battery':
        return <BatteryView key="battery" />;
      case 'airdrop':
        return <AirDropView key="airdrop" />;
      case 'notification':
        return <NotificationView key="notification" />;
      case 'idle':
      default:
        return <IdleView key="idle" />;
    }
  };

  return (
    <div className="relative flex justify-center items-start pt-3 w-full z-50 pointer-events-auto">
      <motion.div
        ref={containerRef}
        layout
        onClick={handleIslandClick}
        initial={false}
        animate={{
          width: currentDimensions.width,
          height: currentDimensions.height,
          borderRadius: currentDimensions.borderRadius,
        }}
        transition={{
          type: 'spring',
          stiffness: springConfig.stiffness,
          damping: springConfig.damping,
          mass: springConfig.mass,
        }}
        className={`relative overflow-hidden cursor-pointer select-none transition-colors duration-300 ${getThemeStyles()}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${mode}-${isExpanded}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="w-full h-full flex items-center justify-center"
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
