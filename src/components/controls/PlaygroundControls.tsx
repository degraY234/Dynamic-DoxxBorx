import React from 'react';
import {
  Music,
  PhoneCall,
  Timer,
  Zap,
  Share2,
  Bell,
  Minimize2,
  Maximize2,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useIslandContext } from '../dynamic-island/IslandController';
import { Slider } from '../ui/Slider';
import { IslandMode } from '../../types/island';

export const PlaygroundControls: React.FC = () => {
  const {
    mode,
    setMode,
    isExpanded,
    setIsExpanded,
    springConfig,
    setSpringConfig,
    triggerCharging,
    triggerAirDrop,
    triggerNotification,
  } = useIslandContext();

  const modes: { id: IslandMode; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'idle', label: 'Idle Notch', icon: <Minimize2 className="w-4 h-4" />, color: 'text-neutral-400' },
    { id: 'music', label: 'Music Player', icon: <Music className="w-4 h-4" />, color: 'text-pink-400' },
    { id: 'call', label: 'Voice Call', icon: <PhoneCall className="w-4 h-4" />, color: 'text-emerald-400' },
    { id: 'timer', label: 'Timer / Clock', icon: <Timer className="w-4 h-4" />, color: 'text-amber-400' },
    { id: 'battery', label: 'MagSafe Charge', icon: <Zap className="w-4 h-4" />, color: 'text-emerald-400' },
    { id: 'airdrop', label: 'AirDrop Transfer', icon: <Share2 className="w-4 h-4" />, color: 'text-blue-400' },
    { id: 'notification', label: 'Notifications', icon: <Bell className="w-4 h-4" />, color: 'text-purple-400' },
  ];

  const presets = [
    { name: 'Apple Native', stiffness: 420, damping: 32, mass: 0.8 },
    { name: 'Snappy & Fast', stiffness: 600, damping: 38, mass: 0.7 },
    { name: 'Playful Bounce', stiffness: 320, damping: 20, mass: 1 },
    { name: 'Slow Elegance', stiffness: 180, damping: 24, mass: 1.2 },
  ];

  return (
    <div className="w-full flex flex-col gap-6 p-6 rounded-3xl glass-panel shadow-2xl text-white">
      {/* Title & Quick Expansion Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            Interactive Island Controller
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Switch modes, customize spring kinetics, or trigger instant iOS events.
          </p>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold tracking-wide uppercase transition-all active:scale-95 border border-white/10"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="w-4 h-4 text-amber-400" />
              <span>Collapse Island</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4 text-emerald-400" />
              <span>Expand Island</span>
            </>
          )}
        </button>
      </div>

      {/* Mode Switches */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">
          Dynamic States & Widgets
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {modes.map((m) => {
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center gap-2 ${
                  isActive
                    ? 'bg-blue-600/30 border-blue-500/60 shadow-lg shadow-blue-500/10 scale-105'
                    : 'bg-neutral-900/60 border-white/5 hover:border-white/15 hover:bg-neutral-800/70 text-neutral-400 hover:text-white'
                }`}
              >
                <div
                  className={`p-2 rounded-xl transition-colors ${
                    isActive ? 'bg-blue-500 text-white' : 'bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {m.icon}
                </div>
                <span className="text-xs font-medium leading-none tracking-tight">
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Scenarios & Preset Triggers */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">
          Simulate System Events
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => triggerCharging(95)}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Plug MagSafe (95%)</span>
          </button>

          <button
            onClick={() => triggerAirDrop('Cinematic_Vlog_4K.mov')}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Receive 4K AirDrop</span>
          </button>

          <button
            onClick={() =>
              triggerNotification({
                title: 'Silent Mode',
                message: 'On',
                iconType: 'silent-on',
                accentColor: '#FF453A',
              })
            }
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Silent Mode Switch</span>
          </button>

          <button
            onClick={() =>
              triggerNotification({
                title: 'Face ID',
                message: 'Unlocked',
                iconType: 'faceid',
                accentColor: '#3B82F6',
              })
            }
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/25 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <span>Face ID Authenticate</span>
          </button>

          <button
            onClick={() =>
              triggerNotification({
                title: 'AirPods Pro 2',
                message: 'Connected (100%)',
                iconType: 'airpods',
                accentColor: '#FFFFFF',
              })
            }
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-purple-500/15 border border-purple-500/30 text-purple-400 hover:bg-purple-500/25 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <span>AirPods Connected</span>
          </button>
        </div>
      </div>

      {/* Spring Physics Kinetics Panel */}
      <div className="pt-4 border-t border-white/10 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-neutral-300 tracking-wider uppercase">
              Framer Motion Spring Kinetics
            </span>
          </div>

          {/* Preset Kinetic Profiles */}
          <div className="flex items-center gap-1.5">
            {presets.map((p) => (
              <button
                key={p.name}
                onClick={() =>
                  setSpringConfig({
                    stiffness: p.stiffness,
                    damping: p.damping,
                    mass: p.mass,
                  })
                }
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors border border-white/5"
              >
                {p.name}
              </button>
            ))}

            <button
              onClick={() =>
                setSpringConfig({ stiffness: 420, damping: 32, mass: 0.8 })
              }
              className="p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
              title="Reset Physics"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Slider
            label="Stiffness (Tension)"
            value={springConfig.stiffness}
            min={100}
            max={800}
            step={10}
            onChange={(val) =>
              setSpringConfig((prev) => ({ ...prev, stiffness: val }))
            }
          />
          <Slider
            label="Damping (Friction)"
            value={springConfig.damping}
            min={10}
            max={80}
            step={1}
            onChange={(val) =>
              setSpringConfig((prev) => ({ ...prev, damping: val }))
            }
          />
          <Slider
            label="Mass (Inertia)"
            value={springConfig.mass}
            min={0.2}
            max={2.5}
            step={0.1}
            onChange={(val) =>
              setSpringConfig((prev) => ({ ...prev, mass: val }))
            }
          />
        </div>
      </div>
    </div>
  );
};
