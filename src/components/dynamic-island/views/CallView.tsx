import React from 'react';
import { motion } from 'framer-motion';
import { Phone, PhoneOff, Mic, MicOff, Volume2 } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const CallView: React.FC = () => {
  const {
    call,
    acceptCall,
    endCall,
    toggleMuteCall,
    toggleSpeakerCall,
    isExpanded,
  } = useIslandContext();

  const formatCallTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3 select-none">
        <div className="flex items-center gap-2">
          <div className="relative">
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.8, 0.2, 0.8] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className={`absolute -inset-1 rounded-full ${
                call.status === 'incoming' ? 'bg-emerald-500' : 'bg-blue-500'
              }`}
            />
            <div
              className={`relative w-5 h-5 rounded-full flex items-center justify-center ${
                call.status === 'incoming' ? 'bg-emerald-500' : 'bg-blue-500'
              } text-white shadow-sm`}
            >
              <Phone className="w-2.5 h-2.5 fill-current" />
            </div>
          </div>
          <span className="text-xs font-medium text-white truncate max-w-[90px]">
            {call.callerName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px] text-neutral-300">
          {call.status === 'active' ? (
            formatCallTime(call.durationSeconds)
          ) : (
            <span className="text-emerald-400 font-sans text-xs">Calling...</span>
          )}
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div className="w-full flex flex-col justify-between p-5 text-white select-none">
      {/* Caller Info Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <motion.div
              animate={
                call.status === 'incoming'
                  ? { scale: [1, 1.15, 1], opacity: [0.5, 0.1, 0.5] }
                  : {}
              }
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute -inset-1.5 rounded-full bg-emerald-500/40 blur-sm"
            />
            <img
              src={call.callerAvatar}
              alt={call.callerName}
              className="relative w-14 h-14 rounded-full object-cover border-2 border-white/20 shadow-md"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <h4 className="font-semibold text-lg leading-tight truncate tracking-tight text-white">
              {call.callerName}
            </h4>
            <p className="text-xs text-neutral-400 truncate mt-0.5">
              {call.callerNumber || 'Mobile'}
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  call.status === 'active' ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-amber-400 animate-pulse'
                }`}
              />
              <span className="text-xs font-mono text-neutral-300">
                {call.status === 'active'
                  ? formatCallTime(call.durationSeconds)
                  : 'Incoming iPhone Call...'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Call Action Controls */}
      <div className="mt-5 flex items-center justify-around gap-4 pt-2 border-t border-white/10">
        {call.status === 'incoming' ? (
          <>
            <button
              onClick={endCall}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
            >
              <div className="w-14 h-14 rounded-full bg-red-500/90 text-white flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:bg-red-500 transition-colors">
                <PhoneOff className="w-6 h-6 fill-current" />
              </div>
              <span className="text-xs text-neutral-400">Decline</span>
            </button>

            <button
              onClick={acceptCall}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:bg-emerald-400 transition-colors">
                <Phone className="w-6 h-6 fill-current" />
              </div>
              <span className="text-xs text-neutral-400">Accept</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={toggleMuteCall}
              className={`flex flex-col items-center gap-1.5 group active:scale-95 transition-transform ${
                call.isMuted ? 'text-white' : 'text-neutral-400'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                  call.isMuted
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-neutral-800/80 border-white/10 text-white hover:bg-neutral-700'
                }`}
              >
                {call.isMuted ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </div>
              <span className="text-[11px]">{call.isMuted ? 'Muted' : 'Mute'}</span>
            </button>

            <button
              onClick={toggleSpeakerCall}
              className={`flex flex-col items-center gap-1.5 group active:scale-95 transition-transform ${
                call.isSpeaker ? 'text-white' : 'text-neutral-400'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                  call.isSpeaker
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-neutral-800/80 border-white/10 text-white hover:bg-neutral-700'
                }`}
              >
                <Volume2 className="w-5 h-5" />
              </div>
              <span className="text-[11px]">Speaker</span>
            </button>

            <button
              onClick={endCall}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-500/30 hover:bg-red-600 transition-colors">
                <PhoneOff className="w-5 h-5 fill-current" />
              </div>
              <span className="text-[11px] text-red-400">End</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
