import React from 'react';
import { motion } from 'framer-motion';
import { Share2, Check, X, FileText, Image as ImageIcon, Video, Archive } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const AirDropView: React.FC = () => {
  const { airdrop, acceptAirDrop, declineAirDrop, isExpanded } = useIslandContext();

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
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="text-blue-400"
          >
            <Share2 className="w-3.5 h-3.5" />
          </motion.div>
          <span className="text-xs font-medium text-white truncate max-w-[80px]">
            AirDrop
          </span>
        </div>
        <div className="font-mono text-xs font-semibold text-blue-400">
          {airdrop.progress}%
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className="w-full flex flex-col justify-between p-5 text-white select-none">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={airdrop.senderAvatar}
            alt={airdrop.senderName}
            className="w-12 h-12 rounded-full object-cover border-2 border-blue-400/50 shadow-md shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-blue-400 font-semibold tracking-wide uppercase flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" />
              AirDrop
            </span>
            <h4 className="font-semibold text-sm truncate text-white">
              {airdrop.senderName}
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 truncate mt-0.5">
              {getFileIcon()}
              <span className="truncate">{airdrop.fileName}</span>
              <span className="font-mono text-[10px] text-neutral-500">
                ({airdrop.fileSize})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 flex flex-col gap-1.5">
        <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden relative">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-[0_0_8px_#3b82f6]"
            style={{ width: `${airdrop.progress}%` }}
            transition={{ ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400">
          <span>{airdrop.status === 'completed' ? 'Received' : 'Transferring...'}</span>
          <span>{airdrop.progress}%</span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-white/10">
        {airdrop.status === 'completed' ? (
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold py-1">
            <Check className="w-4 h-4" />
            <span>Saved to Downloads</span>
          </div>
        ) : (
          <>
            <button
              onClick={declineAirDrop}
              className="px-3.5 py-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium flex items-center gap-1 transition-all active:scale-95"
            >
              <X className="w-3.5 h-3.5" />
              <span>Decline</span>
            </button>
            <button
              onClick={acceptAirDrop}
              className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 shadow-md shadow-blue-500/20 transition-all active:scale-95"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Accept</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
