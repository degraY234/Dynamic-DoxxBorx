import React from 'react';
import { motion } from 'framer-motion';
import { Phone, PhoneOff, Mic, MicOff, Volume2, Swords } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const CallView: React.FC = () => {
  const {
    call,
    acceptCall,
    endCall,
    toggleMuteCall,
    toggleSpeakerCall,
    isExpanded,
    theme,
  } = useIslandContext();

  const isPixel = theme === 'pixel-arcade' || theme === 'pixel-gameboy';

  const formatCallTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className={`flex items-center justify-between w-full h-full px-3 select-none ${isPixel ? 'font-pixel' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="relative">
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.8, 0.2, 0.8] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className={`absolute -inset-1 ${
                isPixel ? 'rounded-none' : 'rounded-full'
              } ${call.status === 'incoming' ? 'bg-emerald-500' : 'bg-cyan-500'}`}
            />
            <div
              className={`relative w-5 h-5 ${
                isPixel ? 'rounded-none border border-black' : 'rounded-full'
              } flex items-center justify-center ${
                call.status === 'incoming' ? 'bg-emerald-500' : 'bg-cyan-500'
              } text-black shadow-sm`}
            >
              <Phone className="w-2.5 h-2.5 fill-current" />
            </div>
          </div>
          <span className={`truncate max-w-[95px] ${isPixel ? 'text-[8px] text-yellow-300' : 'text-xs font-medium text-white'}`}>
            {call.callerName}
          </span>
        </div>

        <div className={`flex items-center gap-1.5 font-mono text-[10px] ${isPixel ? 'text-[8px] text-emerald-400' : 'text-neutral-300'}`}>
          {call.status === 'active' ? (
            formatCallTime(call.durationSeconds)
          ) : (
            <span className="text-emerald-400">CALL...</span>
          )}
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className={`w-full flex flex-col justify-between p-5 text-white select-none ${isPixel ? 'font-pixel' : ''}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`relative shrink-0 w-14 h-14 ${isPixel ? 'rounded-none border-2 border-black bg-neutral-900 shadow-[3px_3px_0_#000]' : 'rounded-full overflow-hidden border-2 border-white/20'}`}>
            <img
              src={call.callerAvatar}
              alt={call.callerName}
              className="w-full h-full object-cover"
            />
            {call.status === 'incoming' && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border border-black animate-ping" />
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <span className={`flex items-center gap-1 ${isPixel ? 'text-[8px] text-pink-400' : 'text-xs text-neutral-400'}`}>
              {call.status === 'incoming' ? (
                <>
                  <Swords className="w-3 h-3 text-amber-400" />
                  <span>INCOMING DUEL / CALL</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>CONNECTED</span>
                </>
              )}
            </span>
            <h4 className={`truncate mt-0.5 ${isPixel ? 'text-xs text-yellow-300' : 'font-bold text-base'}`}>
              {call.callerName}
            </h4>
            <span className={`font-mono mt-0.5 ${isPixel ? 'text-[8px] text-cyan-300' : 'text-xs text-neutral-400'}`}>
              {call.status === 'active' ? formatCallTime(call.durationSeconds) : call.callerNumber}
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="shrink-0 flex flex-col items-end gap-1">
          <span className={`px-2 py-1 text-[9px] ${isPixel ? 'bg-black border border-neutral-700 text-emerald-400' : 'rounded-full bg-white/10 text-neutral-300'}`}>
            {call.status === 'incoming' ? 'ALERT' : 'ACTIVE'}
          </span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="mt-4 flex items-center justify-around gap-3 pt-3 border-t border-white/10">
        {call.status === 'incoming' ? (
          <>
            <button
              onClick={endCall}
              className={`flex-1 py-2.5 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold ${
                isPixel
                  ? 'border-2 border-black shadow-[3px_3px_0_#000] active:translate-y-1 active:shadow-none text-[9px]'
                  : 'rounded-full active:scale-95 text-xs'
              }`}
            >
              <PhoneOff className="w-4 h-4" />
              <span>DECLINE</span>
            </button>
            <button
              onClick={acceptCall}
              className={`flex-1 py-2.5 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold ${
                isPixel
                  ? 'border-2 border-black shadow-[3px_3px_0_#000] active:translate-y-1 active:shadow-none text-[9px]'
                  : 'rounded-full active:scale-95 text-xs text-white'
              }`}
            >
              <Phone className="w-4 h-4 fill-current" />
              <span>ANSWER</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={toggleMuteCall}
              className={`p-2.5 flex items-center justify-center ${
                call.isMuted ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-neutral-800 text-neutral-300'
              } ${isPixel ? 'border border-black shadow-[2px_2px_0_#000]' : 'rounded-full'}`}
              title="Toggle Mute"
            >
              {call.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleSpeakerCall}
              className={`p-2.5 flex items-center justify-center ${
                call.isSpeaker ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40' : 'bg-neutral-800 text-neutral-300'
              } ${isPixel ? 'border border-black shadow-[2px_2px_0_#000]' : 'rounded-full'}`}
              title="Toggle Speaker"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              onClick={endCall}
              className={`px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-2 ${
                isPixel
                  ? 'border-2 border-black shadow-[3px_3px_0_#000] active:translate-y-1 text-[9px]'
                  : 'rounded-full active:scale-95 text-xs'
              }`}
            >
              <PhoneOff className="w-4 h-4" />
              <span>END CALL</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
