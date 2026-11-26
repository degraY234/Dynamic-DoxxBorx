import React from 'react';
import { motion } from 'framer-motion';
import { Share2, Check, X, FileText, Image as ImageIcon, Video, Archive } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const AirDropView: React.FC = () => {
  const { airdrop, acceptAirDrop, declineAirDrop, isExpanded, theme } = useIslandContext();
  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const getFileIcon = () => {
    switch (airdrop.fileType) {
      case 'image':
        return <ImageIcon className="w-4 h-4 text-blue-400" />;
      case 'video':
        return <Video className="w-4 h-4 text-purple-400" />;
      case 'archive':
        return <Archive className="w-4 h-4 text-amber-400" />;
      default:
        return <FileText className="w-4 h-4 text-emerald-400" />;
    }
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className={`flex items-center justify-between w-full h-full px-3.5 select-none ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="text-cyan-400"
          >
            <Share2 className="w-3.5 h-3.5" />
          </motion.div>
          <span className={`truncate max-w-[85px] ${isPixel ? 'text-[8px] text-white' : 'text-xs font-medium'}`}>
            LOOT DROP
          </span>
        </div>
        <div className={`font-mono font-semibold text-cyan-400 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
          {airdrop.progress}%
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className={`w-full flex flex-col justify-between p-5 text-white select-none ${isPixel ? 'font-pixel' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-12 h-12 shrink-0 ${isPixel ? 'border-2 border-black bg-neutral-900 shadow-[2px_2px_0_#000]' : 'rounded-full overflow-hidden border-2 border-cyan-400/50'}`}>
            <img
              src={airdrop.senderAvatar}
              alt={airdrop.senderName}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <span className={`flex items-center gap-1.5 ${isPixel ? 'text-[8px] text-pink-400' : 'text-xs text-blue-400 font-semibold uppercase'}`}>
              <Share2 className="w-3.5 h-3.5" />
              {isPixel ? 'ITEM DROP / TRADE' : 'AirDrop Received'}
            </span>
            <h4 className={`truncate mt-0.5 ${isPixel ? 'text-[11px] text-yellow-300' : 'font-semibold text-sm'}`}>
              {airdrop.senderName}
            </h4>
            <div className={`flex items-center gap-1.5 text-neutral-400 truncate mt-0.5 ${isPixel ? 'text-[8px]' : 'text-xs'}`}>
              {getFileIcon()}
              <span className="truncate">{airdrop.fileName}</span>
              <span className="font-mono text-[9px] text-neutral-500">
                ({airdrop.fileSize})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3.5 flex flex-col gap-1.5">
        <div className={`w-full bg-neutral-800 overflow-hidden relative ${isPixel ? 'h-3 border-2 border-black rounded-none' : 'h-2 rounded-full'}`}>
          <motion.div
            className={`h-full ${isPixel ? 'bg-gradient-to-r from-cyan-400 to-pink-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-[0_0_8px_#3b82f6]'}`}
            style={{ width: `${airdrop.progress}%` }}
            transition={{ ease: 'easeOut' }}
          />
        </div>
        <div className={`flex justify-between items-center font-mono text-neutral-400 ${isPixel ? 'text-[8px]' : 'text-[10px]'}`}>
          <span>{airdrop.status === 'completed' ? 'TRANSFER COMPLETE' : 'DOWNLOADING LOOT'}</span>
          <span className="text-cyan-400 font-semibold">{airdrop.progress}%</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="mt-2.5 flex items-center justify-end gap-3 pt-2 border-t border-white/10">
        <button
          onClick={declineAirDrop}
          className={`flex items-center gap-1 px-3 py-1.5 text-neutral-400 hover:text-white ${
            isPixel
              ? 'border-2 border-black bg-neutral-900 shadow-[2px_2px_0_#000] text-[8px]'
              : 'rounded-full hover:bg-white/10 text-xs'
          }`}
        >
          <X className="w-3.5 h-3.5" />
          <span>DECLINE</span>
        </button>

        <button
          onClick={acceptAirDrop}
          className={`flex items-center gap-1 px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold ${
            isPixel
              ? 'border-2 border-black shadow-[3px_3px_0_#000] active:translate-y-1 text-[8px]'
              : 'rounded-full active:scale-95 text-xs'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>ACCEPT ITEM</span>
        </button>
      </div>
    </div>
  );
};
