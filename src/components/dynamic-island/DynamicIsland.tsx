import React, { useRef, useEffect } from 'react';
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
    contextMenuOpen,
    audio,
  } = useIslandContext();

  const containerRef = useRef<HTMLDivElement>(null);
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  // Determine size classes and styles based on state
  const getIslandDimensions = () => {
    if (!isExpanded) {
      if (mode === 'idle') {
        return {
          width: isPixel ? 140 : 124,
          height: 38,
          borderRadius: isPixel ? 6 : 24,
        };
      }
      return {
        width: isPixel ? 230 : 210,
        height: 38,
        borderRadius: isPixel ? 6 : 24,
      };
    }

    // Expanded views
    switch (mode) {
      case 'notification':
        return {
          width: isPixel ? 380 : 360,
          height: 84,
          borderRadius: isPixel ? 8 : 38,
        };
      case 'battery':
        return {
          width: isPixel ? 390 : 380,
          height: 190,
          borderRadius: isPixel ? 10 : 42,
        };
      case 'music':
        return {
          width: isPixel ? 470 : 460,
          height: isPixel ? 248 : 242,
          borderRadius: isPixel ? 14 : 38,
        };
      case 'timer':
        return {
          width: isPixel ? 410 : 400,
          height: 205,
          borderRadius: isPixel ? 14 : 38,
        };
      case 'airdrop':
        return {
          width: isPixel ? 390 : 380,
          height: 200,
          borderRadius: isPixel ? 10 : 42,
        };
      case 'idle':
      default:
        return {
          width: isPixel ? 140 : 124,
          height: 38,
          borderRadius: isPixel ? 6 : 24,
        };
    }
  };

  const getThemeStyles = () => {
    switch (theme) {
      case 'pixel-arcade':
        return 'bg-gradient-to-b from-[#130d26] via-[#0c0818] to-[#06040c] text-white border-2 border-pink-500 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_28px_rgba(236,72,153,0.4),inset_0_1px_1px_rgba(255,255,255,0.25)] ring-1 ring-cyan-400/50 font-pixel';
      case 'pixel-gameboy':
        return 'bg-[#0f380f] text-[#9bbc0f] border-4 border-[#306230] shadow-[6px_6px_0px_#082008] font-pixel';
      case 'cyberpunk':
        return 'bg-gradient-to-b from-[#071c29] via-[#041018] to-[#02080d] text-white border-2 border-cyan-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_35px_rgba(6,182,212,0.45),inset_0_1px_1px_rgba(34,211,238,0.4)]';
      case 'pure-black':
        return 'bg-[#030304] text-white border-2 border-neutral-800 shadow-[0_25px_60px_rgba(0,0,0,1)]';
      case 'glass-frost':
        return 'bg-gradient-to-b from-[#1e1b4b] via-[#13112e] to-[#090817] text-indigo-50 border-2 border-indigo-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_28px_rgba(129,140,248,0.35),inset_0_1px_1px_rgba(199,210,254,0.3)]';
      case 'titanium':
        return 'bg-gradient-to-b from-[#2c2c34] via-[#1c1c22] to-[#111115] text-white border-2 border-neutral-500 shadow-[0_25px_50px_-12px_rgba(0,0,0,1),inset_0_1px_2px_rgba(255,255,255,0.35)]';
      case 'sakura-pink':
        return 'bg-gradient-to-b from-[#330d24] via-[#1f0716] to-[#11030c] text-pink-50 border-2 border-pink-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_30px_rgba(244,114,182,0.4),inset_0_1px_1px_rgba(251,207,232,0.35)]';
      case 'emerald-matrix':
        return 'bg-gradient-to-b from-[#062e1c] via-[#041d11] to-[#020f08] text-emerald-50 border-2 border-emerald-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_30px_rgba(16,185,129,0.4),inset_0_1px_1px_rgba(167,243,208,0.3)]';
      case 'sunset-gold':
        return 'bg-gradient-to-b from-[#361905] via-[#210f03] to-[#120701] text-amber-50 border-2 border-amber-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_30px_rgba(245,158,11,0.4),inset_0_1px_1px_rgba(253,230,138,0.3)]';
      case 'arctic-neon':
        return 'bg-gradient-to-b from-[#0b2a42] via-[#061826] to-[#030c14] text-cyan-50 border-2 border-sky-400 shadow-[0_20px_50px_rgba(0,0,0,1),0_0_32px_rgba(56,189,248,0.45),inset_0_1px_1px_rgba(186,230,253,0.35)]';
      case 'ios-dark':
      default:
        return 'bg-gradient-to-b from-[#181820] via-[#0f0f14] to-[#07070a] text-white border-2 border-neutral-700 shadow-[0_25px_60px_-12px_rgba(0,0,0,1),0_0_25px_rgba(56,189,248,0.18),inset_0_1px_1px_rgba(255,255,255,0.25)]';
    }
  };

  const currentDimensions = getIslandDimensions();

  // Notify Electron of size change so the desktop window bounds adjust dynamically (expand window when right-click settings menu is open!)
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).electronAPI?.setIslandSize) {
      const targetW = contextMenuOpen ? Math.max(currentDimensions.width, 505) : currentDimensions.width;
      const targetH = contextMenuOpen ? currentDimensions.height + 460 : currentDimensions.height;
      (window as any).electronAPI.setIslandSize(targetW, targetH);
    }
  }, [currentDimensions.width, currentDimensions.height, contextMenuOpen]);

  const handleIslandClick = (e: React.MouseEvent) => {
    // Prevent click on inner controls from toggling expand
    if ((e.target as HTMLElement).closest('button, input, [role="button"]')) {
      return;
    }
    audio.playPixelClick();
    if (mode === 'idle') {
      setMode('music');
      return;
    }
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
    <div className="relative flex justify-center items-start pt-2 w-full z-50 pointer-events-auto">
      <motion.div
        ref={containerRef}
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
        className={`relative flex items-center justify-center overflow-hidden cursor-pointer select-none transition-colors duration-300 ${getThemeStyles()}`}
        style={{
          transformOrigin: 'top center',
          willChange: 'width, height, border-radius',
        }}
      >
        <AnimatePresence mode="wait">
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
