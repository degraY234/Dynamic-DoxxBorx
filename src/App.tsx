import React from 'react';
import {
  IslandProvider,
  useIslandContext,
} from './components/dynamic-island/IslandController';
import { DynamicIsland } from './components/dynamic-island/DynamicIsland';
import { PlaygroundControls } from './components/controls/PlaygroundControls';
import { ThemeSelector } from './components/controls/ThemeSelector';
import {
  Wifi,
  Signal,
  Battery,
  Github,
  Layers,
  Sparkles,
  Cpu,
  Zap,
  ExternalLink,
} from 'lucide-react';

const IslandAppContent: React.FC = () => {
  const { wallpaper, deviceFrame } = useIslandContext();

  const getWallpaperGradient = () => {
    switch (wallpaper) {
      case 'aurora':
        return 'from-emerald-950 via-teal-950/80 to-slate-950';
      case 'midnight':
        return 'from-slate-950 via-neutral-950 to-black';
      case 'cyber':
        return 'from-purple-950 via-indigo-950 to-neutral-950';
      case 'gradient':
        return 'from-amber-950/80 via-rose-950/90 to-slate-950';
      case 'liquid':
      default:
        return 'from-blue-950/80 via-indigo-950/90 to-black';
    }
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b ${getWallpaperGradient()} text-white flex flex-col items-center transition-colors duration-700 selection:bg-blue-500 selection:text-white pb-16`}
    >
      {/* Top ambient lighting aura */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-blue-500/10 via-transparent to-transparent pointer-events-none blur-3xl" />

      {/* Navigation Header */}
      <header className="w-full max-w-6xl px-6 py-5 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-black border border-white/20 flex items-center justify-center shadow-lg">
            <div className="w-5 h-2.5 rounded-full bg-white/90" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight flex items-center gap-2">
              Dynamic Island Pro
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                v1.0
              </span>
            </h1>
            <p className="text-xs text-neutral-400">
              Interactive iOS Morphing Island & Widget Suite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-neutral-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Framer Motion Spring Physics</span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-black font-semibold hover:bg-neutral-200 transition-all active:scale-95"
          >
            <Github className="w-4 h-4" />
            <span>Star on GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Island Stage */}
      <main className="w-full max-w-6xl px-4 flex flex-col items-center gap-8 mt-2 z-10">
        {deviceFrame ? (
          /* iPhone 16 Pro Titanium Hardware Frame Mockup */
          <div className="relative w-[400px] h-[780px] rounded-[55px] bg-[#1a1a1d] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.9),inset_0_0_2px_2px_rgba(255,255,255,0.15)] border-[4px] border-[#38383e] flex flex-col overflow-hidden">
            {/* Screen bezel interior */}
            <div
              className={`relative w-full h-full rounded-[45px] overflow-hidden flex flex-col justify-between bg-gradient-to-b ${getWallpaperGradient()} shadow-inner`}
            >
              {/* iPhone Status Bar */}
              <div className="relative w-full pt-3 px-7 flex items-center justify-between text-xs font-semibold text-white/90 z-40 select-none">
                <span>9:41</span>
                <div className="flex items-center gap-2 text-white/90">
                  <Signal className="w-3.5 h-3.5" />
                  <Wifi className="w-3.5 h-3.5" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              {/* Dynamic Island in notch position */}
              <div className="absolute top-2 inset-x-0 flex justify-center z-50">
                <DynamicIsland />
              </div>

              {/* Mockup Lockscreen / Homescreen Center */}
              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center select-none pointer-events-none pt-12">
                <span className="text-xs uppercase tracking-widest text-neutral-400 font-medium">
                  Monday, November 23
                </span>
                <h2 className="text-6xl font-light tracking-tight text-white/95 mt-1">
                  09:41
                </h2>
                <div className="mt-8 flex flex-col items-center gap-2 text-neutral-400 text-xs max-w-xs">
                  <p>Tap the Island above to expand and experience fluid spring morphing.</p>
                </div>
              </div>

              {/* iPhone Home Indicator */}
              <div className="w-full pb-3 flex justify-center z-40">
                <div className="w-36 h-1 rounded-full bg-white/70" />
              </div>
            </div>
          </div>
        ) : (
          /* Free Floating Island Stage */
          <div className="w-full flex flex-col items-center">
            <div className="relative w-full min-h-[220px] flex justify-center items-start pt-6">
              <DynamicIsland />
            </div>
            <p className="text-xs text-neutral-400 text-center -mt-2">
              Click anywhere on the Dynamic Island to toggle compact/expanded state.
            </p>
          </div>
        )}

        {/* Global Controls & Theme Switcher */}
        <div className="w-full max-w-4xl flex flex-col gap-5">
          <ThemeSelector />
          <PlaygroundControls />
        </div>

        {/* Architectural Highlights & Feature Cards */}
        <section className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h4 className="font-semibold text-sm text-white">Modular View Architecture</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Clean separation of views (Music, Call, Timer, Battery, AirDrop) enabling instant addition of new custom widgets.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <h4 className="font-semibold text-sm text-white">Spring Physics Engine</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Powered by Framer Motion layout springs. Fine-tune stiffness, damping, and mass in real-time with zero layout shifts.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h4 className="font-semibold text-sm text-white">Synthesized Audio SFX</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Built-in Web Audio API synthesizer generates organic tactile click, chime, and morph audio without heavy external media assets.
            </p>
          </div>
        </section>

        {/* Quick Developer Guide snippet */}
        <section className="w-full max-w-4xl p-6 rounded-2xl glass-panel text-xs text-neutral-300 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              How to add a new custom Island widget:
            </span>
            <span className="font-mono text-neutral-500 text-[11px]">Developer API</span>
          </div>
          <div className="p-4 rounded-xl bg-black/60 font-mono text-[11px] leading-relaxed overflow-x-auto text-neutral-300 border border-white/5">
            <span className="text-blue-400">// 1. Trigger from anywhere in your app:</span>
            <br />
            <span className="text-purple-400">const</span> {'{'} setMode, triggerNotification {'}'} = <span className="text-yellow-300">useDynamicIsland</span>();
            <br />
            <span className="text-purple-400">triggerNotification</span>({'{'} title: <span className="text-emerald-300">'Ride Arrived'</span>, message: <span className="text-emerald-300">'Uber Black is waiting'</span> {'}'});
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-neutral-500 flex flex-col items-center gap-2">
        <p>Crafted with React, Vite, Tailwind CSS & Framer Motion.</p>
        <div className="flex items-center gap-4 text-neutral-400">
          <a
            href="https://developer.apple.com/design/human-interface-guidelines/live-activities"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Apple HIG Guidelines</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>•</span>
          <a
            href="https://framer.com/motion"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Framer Motion</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <IslandProvider>
      <IslandAppContent />
    </IslandProvider>
  );
}
