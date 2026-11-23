import React from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}

export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <div className="flex justify-between items-center text-neutral-300 font-medium">
        <span>{label}</span>
        <span className="font-mono text-neutral-400 bg-neutral-800/60 px-2 py-0.5 rounded border border-white/5">
          {value}
          {unit}
        </span>
      </div>
      <div className="relative flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-neutral-700/60 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
};
