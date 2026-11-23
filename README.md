# Dynamic Island Pro 🏝️

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.18-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> A high-end, portfolio-grade **Dynamic Island** interactive web application inspired by Apple's iOS Live Activities and Dynamic Island, extended with modular desktop/web widgets, real-time Framer Motion spring kinetics, synthesized Web Audio API sound effects, and customizable themes.

---

## ✨ Features & Highlight Reel

- 🧬 **Fluid Spring Physics**: Powered by Framer Motion layout morphing. Zero layout shift with realistic mass, stiffness, and damping physics.
- 📱 **Dual Display Modes**:
  - **iPhone 16 Pro Hardware Mockup**: Experience the Island nested naturally in an ultra-realistic titanium phone bezel with status bar, wallpaper, and home indicator.
  - **Free-Floating Desktop Island**: A floating interactive notch designed for desktop and modern web apps.
- 🎛️ **Modular Widget Suite**:
  - **Idle Pill**: Camera notch with sensor reflections, privacy indicators, and click-to-expand.
  - **Music Player**: Interactive seek bar, live animated multi-bar audio visualizer, album artwork with back-glow, and playback controls.
  - **Voice Call**: Realistic incoming and active call states, call duration timer, caller avatar with pulse rings, mute, speaker, and end call controls.
  - **Countdown Timer**: Circular SVG progress ring, real-time countdown, pause/resume, and +1m quick extension.
  - **MagSafe Charging**: Animated battery percentage gauge with neon pulse ring and charging stats.
  - **AirDrop Transfer**: Real-time file reception progress animation with sender details and confetti celebration upon completion.
  - **System Notifications**: Silent switch, Face ID unlock, and AirPods Pro connection banners.
- 🔊 **Zero-Asset Web Audio API Synthesizer**: Built-in sound effects engine that generates organic tactile click, chime, ring, and spring morph audio directly via browser oscillators—no heavy external audio files needed!
- 🎨 **Theme & Wallpaper Customization**:
  - Themes: iOS 18 Dark, Pure OLED Black, Frosted Glass, Cyberpunk Neon, and Titanium Silver.
  - Dynamic Wallpapers: iOS 18 Liquid, Northern Aurora, Midnight Deep, Cyber Grid, and Sunset Glow.
- 🛠️ **Real-Time Physics Playground**: Customize spring stiffness, damping, and mass with live sliders, or pick from presets like *Apple Native*, *Snappy & Fast*, *Playful Bounce*, and *Slow Elegance*.

---

## 🏗️ Architecture & Directory Structure

The project is structured according to enterprise React and design-system standards:

```text
isle island dynamic/
├── public/                     # Static assets & favicons
├── src/
│   ├── components/
│   │   ├── dynamic-island/
│   │   │   ├── DynamicIsland.tsx        # Main container with spring layout animations
│   │   │   ├── IslandController.tsx     # Centralized state machine & Context provider
│   │   │   └── views/                   # Modular state views
│   │   │       ├── IdleView.tsx         # Minimal camera notch & sensor
│   │   │       ├── MusicView.tsx        # Media playback & waveform visualizer
│   │   │       ├── CallView.tsx         # Voice call card (incoming & active)
│   │   │       ├── TimerView.tsx        # Countdown timer with SVG circular ring
│   │   │       ├── BatteryView.tsx      # Charging status & percentage ring
│   │   │       ├── AirDropView.tsx      # File transfer progress animation
│   │   │       └── NotificationView.tsx # System notification pill & banners
│   │   ├── controls/
│   │   │   ├── PlaygroundControls.tsx   # Floating interactive control panel & physics sliders
│   │   │   └── ThemeSelector.tsx        # Theme and wallpaper style switcher
│   │   └── ui/                          # Reusable buttons, sliders, badges, and waveform
│   │       ├── Button.tsx
│   │       ├── Slider.tsx
│   │       ├── Badge.tsx
│   │       └── Waveform.tsx
│   ├── hooks/
│   │   ├── useDynamicIsland.ts          # Ergonomic hook to trigger island events from anywhere
│   │   └── useAudioFeedback.ts         # Lightweight Web Audio API synthesizer
│   ├── types/
│   │   └── island.ts                    # Strict TypeScript definitions for all island states
│   ├── App.tsx                          # Application entry & showcase shell
│   ├── index.css                        # Tailwind CSS styles & glassmorphic utilities
│   └── main.tsx                         # React 18 DOM mount
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/dynamic-island-pro.git
cd "isle island dynamic"
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000` (or the port Vite outputs).

### 3. Build for Production
```bash
npm run build
```
The optimized production bundle will be generated in `dist/`.

### 4. Preview Production Build
```bash
npm run preview
```

---

## 🧩 How to Add a Custom Island Widget

Adding a new widget or live activity state is straightforward:

### Step 1: Extend Types
Open `src/types/island.ts` and add your state key to `IslandMode`:
```typescript
export type IslandMode =
  | 'idle'
  | 'music'
  | 'call'
  | 'timer'
  | 'battery'
  | 'airdrop'
  | 'notification'
  | 'delivery'; // <- Add your new mode
```

### Step 2: Create Your View Component
In `src/components/dynamic-island/views/`, create `DeliveryView.tsx`:
```tsx
import React from 'react';
import { Package, Bike } from 'lucide-react';
import { useIslandContext } from '../IslandController';

export const DeliveryView: React.FC = () => {
  const { isExpanded } = useIslandContext();

  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between w-full h-full px-3.5 select-none">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <Bike className="w-3.5 h-3.5" />
        </div>
        <span className="font-mono text-xs text-white">12 min</span>
      </div>
    );
  }

  return (
    <div className="w-full p-5 text-white flex flex-col gap-2">
      <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase">
        <Package className="w-4 h-4" />
        <span>DoorDash Courier</span>
      </div>
      <h4 className="font-bold text-base">Your order is on the way</h4>
      <p className="text-xs text-neutral-400">Estimated arrival in 12-15 minutes</p>
    </div>
  );
};
```

### Step 3: Register in DynamicIsland.tsx
Add dimensions and your view to `src/components/dynamic-island/DynamicIsland.tsx`:
```tsx
case 'delivery':
  return { width: 375, height: 160, borderRadius: 40 };

// In renderCurrentView:
case 'delivery':
  return <DeliveryView key="delivery" />;
```

### Step 4: Trigger from Anywhere
```tsx
import { useDynamicIsland } from './hooks/useDynamicIsland';

const MyButton = () => {
  const { setMode } = useDynamicIsland();
  return <button onClick={() => setMode('delivery')}>Track Order</button>;
};
```

---

## 🌐 Deployment Guide

### Deploy to Vercel (Recommended)
1. Push your repository to GitHub.
2. Visit [Vercel Dashboard](https://vercel.com/new).
3. Import this repository.
4. Framework preset: **Vite**.
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **Deploy**.

### Deploy to GitHub Pages
1. In `vite.config.ts`, set the base path to your repository name:
   ```typescript
   export default defineConfig({
     base: '/dynamic-island-pro/',
     plugins: [react()],
   });
   ```
2. Run `npm run build`.
3. Use GitHub Actions or `gh-pages` to deploy the `dist/` directory.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Crafted with precision, passion, and attention to micro-interactions.
