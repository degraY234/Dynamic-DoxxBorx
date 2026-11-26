import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useIslandContext } from '../dynamic-island/IslandController';
import { CatVariant } from '../../types/island';

interface MascotBuddyProps {
  isPlaying: boolean;
  onInteract?: () => void;
  isPixel?: boolean;
}

type CatBehavior = 'groove' | 'dj-spin' | 'purr-love' | 'sleep' | 'stretch' | 'groom';

interface CatSkinPalette {
  name: string;
  furMain: string;
  furSecondary: string;
  earInner: string;
  eyeColor: string;
  cheekColor: string;
  collarColor: string;
  bellColor: string;
  stripeColor?: string;
  patchColor?: string;
}

const CAT_PALETTES: Record<CatVariant, CatSkinPalette> = {
  'cyber-neko': {
    name: 'Cyber Neko',
    furMain: '#1e1b2e',
    furSecondary: '#312e48',
    earInner: '#f472b6',
    eyeColor: '#38bdf8',
    cheekColor: '#fb7185',
    collarColor: '#ec4899',
    bellColor: '#facc15',
  },
  'black-void': {
    name: 'Kuro Void',
    furMain: '#111115',
    furSecondary: '#27272a',
    earInner: '#fda4af',
    eyeColor: '#facc15',
    cheekColor: '#f43f5e',
    collarColor: '#ef4444',
    bellColor: '#fde047',
  },
  'calico-lucky': {
    name: 'Miko Calico',
    furMain: '#fffbeb',
    furSecondary: '#fde68a',
    earInner: '#fda4af',
    eyeColor: '#10b981',
    cheekColor: '#fb7185',
    collarColor: '#10b981',
    bellColor: '#f59e0b',
    patchColor: '#f97316',
    stripeColor: '#27272a',
  },
  'orange-tabby': {
    name: 'Oyen Tabby',
    furMain: '#fb923c',
    furSecondary: '#fed7aa',
    earInner: '#fda4af',
    eyeColor: '#22c55e',
    cheekColor: '#f43f5e',
    collarColor: '#06b6d4',
    bellColor: '#fde047',
    stripeColor: '#c2410c',
  },
  'sakura-mochii': {
    name: 'Sakura Mochi',
    furMain: '#fbcfe8',
    furSecondary: '#fdf2f8',
    earInner: '#f472b6',
    eyeColor: '#a855f7',
    cheekColor: '#f43f5e',
    collarColor: '#d946ef',
    bellColor: '#fde047',
  },
  'white-snow': {
    name: 'Shiro Snow',
    furMain: '#f8fafc',
    furSecondary: '#e2e8f0',
    earInner: '#fbcfe8',
    eyeColor: '#38bdf8',
    cheekColor: '#fb7185',
    collarColor: '#3b82f6',
    bellColor: '#facc15',
  },
};

export const MascotBuddy: React.FC<MascotBuddyProps> = ({
  isPlaying,
  onInteract,
}) => {
  const { catVariant } = useIslandContext();
  const palette = CAT_PALETTES[catVariant] || CAT_PALETTES['cyber-neko'];

  const [behavior, setBehavior] = useState<CatBehavior>(isPlaying ? 'groove' : 'sleep');
  const [clickCount, setClickCount] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const [dialogue, setDialogue] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  const dialoguesPlaying = [
    'Meow~ Beat-nya asik! 🎧',
    'Nyaa~ Auto goyang! 🐾',
    'DJ Neko in the house! 🎶',
    'Purrrr~ Lagu favorit! ✨',
  ];

  const dialoguesIdle = [
    'Zzz... mimpi ikan 🐟',
    'Meow? Putar lagu yuk! 🎵',
    'Purrr... elus lagi dong 😸',
    'Nyam nyam... santai~ ☕',
  ];

  // Automatically cycle rich cat animations every few seconds
  useEffect(() => {
    if (isPlaying) {
      setBehavior('groove');
      const interval = setInterval(() => {
        setBehavior((prev) => (prev === 'groove' ? 'dj-spin' : 'groove'));
      }, 6500);
      return () => clearInterval(interval);
    } else {
      setBehavior('sleep');
      const interval = setInterval(() => {
        const idleStates: CatBehavior[] = ['sleep', 'groom', 'stretch'];
        setBehavior(idleStates[Math.floor(Math.random() * idleStates.length)]);
      }, 7000);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  // Natural eye blink timer
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3400);
    return () => clearInterval(blinkInterval);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setClickCount((prev) => prev + 1);
    setShowHeart(true);
    setBehavior('purr-love');
    setTimeout(() => {
      setShowHeart(false);
      setBehavior(isPlaying ? 'groove' : 'sleep');
    }, 1800);

    const list = isPlaying ? dialoguesPlaying : dialoguesIdle;
    setDialogue(list[clickCount % list.length]);
    setTimeout(() => setDialogue(null), 2400);

    if (onInteract) onInteract();
  };

  return (
    <div
      onClick={handleClick}
      className="relative flex flex-col items-center justify-center cursor-pointer select-none group"
      title={`Klik untuk elus ${palette.name}!`}
    >
      {/* Speech Bubble */}
      <AnimatePresence>
        {dialogue && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.8 }}
            animate={{ opacity: 1, y: -2, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.8 }}
            className="absolute -top-7 left-0 z-50 whitespace-nowrap px-2 py-0.5 rounded-lg bg-neutral-950/95 border border-pink-400/80 text-[8px] text-pink-200 font-semibold shadow-xl pointer-events-none"
          >
            {dialogue}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Hearts when petted */}
      <AnimatePresence>
        {showHeart && (
          <motion.div
            initial={{ opacity: 1, y: 0, scale: 0.7 }}
            animate={{ opacity: 0, y: -22, scale: 1.35 }}
            exit={{ opacity: 0 }}
            className="absolute -top-5 text-pink-400 text-xs pointer-events-none z-40"
          >
            💗✨
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Musical Notes when playing */}
      {isPlaying && (
        <div className="absolute -top-3 inset-x-0 flex justify-between px-0.5 pointer-events-none">
          <motion.span
            animate={{ y: [-1, -9, -1], opacity: [0.3, 1, 0.3], rotate: [-10, 12, -10] }}
            transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
            className="text-[9px] text-cyan-400 font-bold"
          >
            ♪
          </motion.span>
          <motion.span
            animate={{ y: [0, -11, 0], opacity: [0.4, 1, 0.4], rotate: [10, -12, 10] }}
            transition={{ repeat: Infinity, duration: 1.6, delay: 0.3, ease: 'easeInOut' }}
            className="text-[10px] text-pink-400 font-bold"
          >
            ♫
          </motion.span>
        </div>
      )}

      {/* Floating Zzz when sleeping */}
      {!isPlaying && behavior === 'sleep' && (
        <div className="absolute -top-3 right-0 pointer-events-none">
          <motion.span
            animate={{ y: [0, -10], opacity: [0, 1, 0], x: [0, 5] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeOut' }}
            className="text-[8px] text-cyan-300/90 font-mono font-bold"
          >
            zZ
          </motion.span>
        </div>
      )}

      {/* Fluid Organic Animated Cat SVG */}
      <motion.div
        animate={
          behavior === 'purr-love'
            ? {
                y: [0, -6, 0, -4, 0],
                scale: [1, 1.08, 0.96, 1.05, 1],
                rotate: [0, -5, 5, -3, 0],
              }
            : isPlaying
            ? {
                y: [0, -3.5, 0, -2.5, 0],
                rotate: behavior === 'dj-spin' ? [-4, 5, -5, 4, -4] : [-2.5, 2.5, -2.5],
                scaleY: [1, 0.94, 1.04, 0.96, 1],
                scaleX: [1, 1.04, 0.97, 1.02, 1],
              }
            : behavior === 'stretch'
            ? {
                scaleY: [1, 1.12, 0.92, 1],
                scaleX: [1, 0.92, 1.06, 1],
                y: [0, -3, 1, 0],
              }
            : {
                scaleY: [1, 1.03, 1],
                y: [0, 1, 0],
              }
        }
        transition={{
          repeat: Infinity,
          duration: behavior === 'purr-love' ? 0.55 : isPlaying ? 0.58 : 2.6,
          ease: 'easeInOut',
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="w-14 h-14 flex items-center justify-center filter drop-shadow-[0_5px_12px_rgba(0,0,0,0.65)]"
      >
        <svg viewBox="0 0 80 80" className="w-full h-full overflow-visible">
          {/* Floor Soft Shadow */}
          <ellipse cx="40" cy="71" rx="22" ry="4.5" fill="rgba(0,0,0,0.4)" />

          {/* Wagging Fluffy Cat Tail */}
          <motion.path
            d="M 55 60 Q 73 56 71 40 Q 69 31 63 36"
            fill="none"
            stroke={palette.patchColor || palette.furMain}
            strokeWidth="6.5"
            strokeLinecap="round"
            animate={{
              d: isPlaying
                ? [
                    'M 55 60 Q 74 54 72 37 Q 70 28 63 34',
                    'M 55 60 Q 70 64 74 47 Q 75 38 67 42',
                    'M 55 60 Q 74 54 72 37 Q 70 28 63 34',
                  ]
                : [
                    'M 55 60 Q 71 58 69 44 Q 68 38 63 41',
                    'M 55 60 Q 68 62 71 49 Q 71 43 65 45',
                    'M 55 60 Q 71 58 69 44 Q 68 38 63 41',
                  ],
            }}
            transition={{
              repeat: Infinity,
              duration: isPlaying ? 0.65 : 2.4,
              ease: 'easeInOut',
            }}
          />

          {/* Plump Sitting Cat Torso */}
          <path
            d="M 24 46 C 21 56 22 68 32 69 L 48 69 C 58 68 59 56 56 46 Z"
            fill={palette.furMain}
          />
          {/* Soft Belly Patch */}
          <ellipse cx="40" cy="58" rx="10" ry="8.5" fill={palette.furSecondary} />

          {/* Cute Collar & Golden Bell */}
          <path
            d="M 27 47 Q 40 52 53 47"
            fill="none"
            stroke={palette.collarColor}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="40" cy="51" r="3.2" fill={palette.bellColor} stroke="#000" strokeWidth="0.8" />
          <circle cx="40" cy="51.8" r="0.8" fill="#713f12" />

          {/* Cat Head Group (tilts & bobs organically) */}
          <motion.g
            animate={
              isPlaying
                ? { rotate: [-3, 3, -3], y: [0, 1.5, 0] }
                : behavior === 'groom'
                ? { rotate: [0, 8, 0] }
                : { rotate: [0, 1, 0] }
            }
            transition={{
              repeat: Infinity,
              duration: isPlaying ? 0.58 : 2.5,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: '40px 36px' }}
          >
            {/* Left Ear */}
            <path
              d="M 18 29 C 15 17 17 10 21 10 C 25 10 31 17 34 22 Z"
              fill={palette.patchColor || palette.furMain}
            />
            <path d="M 20 26 C 18 18 19 13 21.5 13 C 24 13 28 18 30 22 Z" fill={palette.earInner} />

            {/* Right Ear */}
            <path
              d="M 62 29 C 65 17 63 10 59 10 C 55 10 49 17 46 22 Z"
              fill={palette.stripeColor || palette.furMain}
            />
            <path d="M 60 26 C 62 18 61 13 58.5 13 C 56 13 52 18 50 22 Z" fill={palette.earInner} />

            {/* Round Fluffy Cheeks & Head Contour */}
            <path
              d="M 17 34 C 15 22 26 18 40 18 C 54 18 65 22 63 34 C 66 43 58 49 40 49 C 22 49 14 43 17 34 Z"
              fill={palette.furMain}
            />

            {/* Calico / Tabby Forehead Stripes */}
            {palette.stripeColor && (
              <g opacity="0.85">
                <path d="M 40 19 L 40 25" stroke={palette.stripeColor} strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 35 20 L 36 24" stroke={palette.stripeColor} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M 45 20 L 44 24" stroke={palette.stripeColor} strokeWidth="1.8" strokeLinecap="round" />
              </g>
            )}
            {palette.patchColor && (
              <path
                d="M 18 30 C 18 22 26 19 33 20 C 31 27 25 32 18 30 Z"
                fill={palette.patchColor}
                opacity="0.85"
              />
            )}

            {/* Whiskers (Left & Right) */}
            <g stroke="#a1a1aa" strokeWidth="1.1" strokeLinecap="round" opacity="0.75">
              <line x1="16" y1="36" x2="9" y2="34" />
              <line x1="16" y1="39" x2="8" y2="39" />
              <line x1="64" y1="36" x2="71" y2="34" />
              <line x1="64" y1="39" x2="72" y2="39" />
            </g>

            {/* Rosy Cheeks */}
            <ellipse cx="23.5" cy="39.5" rx="3.8" ry="2.2" fill={palette.cheekColor} opacity="0.65" />
            <ellipse cx="56.5" cy="39.5" rx="3.8" ry="2.2" fill={palette.cheekColor} opacity="0.65" />

            {/* Expressive Eyes */}
            {behavior === 'purr-love' ? (
              // Super happy heart/curved eyes
              <>
                <path
                  d="M 25 34 Q 29.5 28 34 34"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M 46 34 Q 50.5 28 55 34"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </>
            ) : !isPlaying && behavior === 'sleep' ? (
              // Peaceful sleeping curved eyes
              <>
                <path
                  d="M 25 34 Q 29.5 38 34 34"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 46 34 Q 50.5 38 55 34"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            ) : isBlinking || (isPlaying && behavior === 'dj-spin') ? (
              // Happy vibing ^ ^ eyes
              <>
                <path
                  d="M 25 35 Q 29.5 29 34 35"
                  fill="none"
                  stroke={palette.eyeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 46 35 Q 50.5 29 55 35"
                  fill="none"
                  stroke={palette.eyeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </>
            ) : (
              // Big shiny anime cat eyes
              <>
                <ellipse cx="29.5" cy="34" rx="4.2" ry="4.6" fill="#09090b" />
                <ellipse cx="29.5" cy="34" rx="3.4" ry="3.8" fill={palette.eyeColor} />
                <ellipse cx="29.5" cy="34.2" rx="1.7" ry="2.5" fill="#09090b" />
                <circle cx="28" cy="32.2" r="1.3" fill="#ffffff" />
                <circle cx="31" cy="35.5" r="0.6" fill="#ffffff" />

                <ellipse cx="50.5" cy="34" rx="4.2" ry="4.6" fill="#09090b" />
                <ellipse cx="50.5" cy="34" rx="3.4" ry="3.8" fill={palette.eyeColor} />
                <ellipse cx="50.5" cy="34.2" rx="1.7" ry="2.5" fill="#09090b" />
                <circle cx="49" cy="32.2" r="1.3" fill="#ffffff" />
                <circle cx="52" cy="35.5" r="0.6" fill="#ffffff" />
              </>
            )}

            {/* Cute Pink Triangle Nose & "w" Cat Mouth */}
            <polygon points="38.2,37.5 41.8,37.5 40,39.8" fill="#f472b6" />
            {isPlaying || behavior === 'purr-love' ? (
              <g>
                <path
                  d="M 35.5 40.5 Q 37.8 43.2 40 40.5 Q 42.2 43.2 44.5 40.5"
                  fill="none"
                  stroke="#f472b6"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {behavior === 'dj-spin' && (
                  <path d="M 38.5 41.8 Q 40 45 41.5 41.8 Z" fill="#fb7185" />
                )}
              </g>
            ) : (
              <path
                d="M 36.5 40.8 Q 38.2 42.5 40 40.8 Q 41.8 42.5 43.5 40.8"
                fill="none"
                stroke="#a1a1aa"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}

            {/* Glowing Neon DJ Headphones when Music is Playing */}
            {isPlaying && (
              <g className="filter drop-shadow-[0_0_6px_rgba(56,189,248,0.7)]">
                <path
                  d="M 14 34 C 13 13 67 13 66 34"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <rect x="11" y="27" width="6.5" height="14" rx="3.2" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
                <rect x="62.5" y="27" width="6.5" height="14" rx="3.2" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
                <circle cx="14.2" cy="34" r="1.5" fill="#e0f2fe" />
                <circle cx="65.8" cy="34" r="1.5" fill="#e0f2fe" />
              </g>
            )}
          </motion.g>

          {/* Animated Front Paws (Bongo tapping / DJing / Grooming) */}
          <motion.g
            animate={
              isPlaying
                ? { y: [0, -3.5, 0, -2, 0] }
                : behavior === 'groom'
                ? { y: [0, -10, 0], x: [0, -3, 0] }
                : { y: [0, 0, 0] }
            }
            transition={{ repeat: Infinity, duration: isPlaying ? 0.35 : 1.4 }}
          >
            <ellipse cx="31" cy="66" rx="5.2" ry="3.6" fill={palette.furSecondary} stroke={palette.furMain} strokeWidth="1" />
            <circle cx="29.5" cy="66" r="1" fill="#f472b6" />
            <circle cx="32.5" cy="66" r="1" fill="#f472b6" />
          </motion.g>

          <motion.g
            animate={
              isPlaying
                ? { y: [-2.5, 0, -3.5, 0, -2.5] }
                : { y: [0, 0, 0] }
            }
            transition={{ repeat: Infinity, duration: isPlaying ? 0.35 : 1.8 }}
          >
            <ellipse cx="49" cy="66" rx="5.2" ry="3.6" fill={palette.furSecondary} stroke={palette.furMain} strokeWidth="1" />
            <circle cx="47.5" cy="66" r="1" fill="#f472b6" />
            <circle cx="50.5" cy="66" r="1" fill="#f472b6" />
          </motion.g>
        </svg>
      </motion.div>

      {/* Cute Cat Name & Status Tag */}
      <span
        className={`mt-0.5 text-[7px] font-mono tracking-tight uppercase px-1.5 py-0.2 rounded-full border transition-all ${
          isPlaying
            ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 shadow-[0_0_8px_rgba(236,72,153,0.3)]'
            : 'bg-neutral-900/90 text-neutral-400 border-white/10'
        }`}
      >
        {isPlaying
          ? behavior === 'dj-spin'
            ? '🐾 DJ Neko'
            : '😺 Vibing'
          : behavior === 'groom'
          ? '🐾 Grooming'
          : behavior === 'stretch'
          ? '🐾 Stretch'
          : '💤 Napping'}
      </span>
    </div>
  );
};
