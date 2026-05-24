import React from "react";
import { motion } from "motion/react";

interface DonutItem {
  label: string;
  value: number; // raw value
  percentage: number; // value from 0 to 100
  color: string;
}

interface RadialDonutChartProps {
  id: string;
  title: string;
  data: DonutItem[];
  centerLabel: string;
  centerValue: string;
}

export const RadialDonutChart: React.FC<RadialDonutChartProps> = ({
  id,
  title,
  data,
  centerLabel,
  centerValue
}) => {
  // SVG calculation: Radius is 40, Circumference is 2 * PI * 40 ≈ 251.327
  const radius = 40;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  
  // Sort data descending so the principal segment starts cleanly
  let currentOffset = 0;

  return (
    <div id={id} className="bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between hover:shadow-sm transition-shadow h-full">
      <h4 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider mb-6">
        {title}
      </h4>

      {/* Donut SVG Ring */}
      <div className="relative flex justify-center items-center py-4">
        <div className="relative w-40 h-40">
          <svg viewBox="0 0 100 100" className="w-[160px] h-[160px] transform -rotate-90">
            {/* Background trace circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#f3f4f6"
              strokeWidth={strokeWidth}
            />

            {/* Render segments */}
            {data.map((item, idx) => {
              const segmentCirc = (item.percentage / 100) * circumference;
              const strokeOffset = -currentOffset;
              currentOffset += segmentCirc;

              if (item.percentage <= 0) return null;

              return (
                <motion.circle
                  key={item.label}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${segmentCirc} ${circumference}`}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="butt"
                  initial={{ strokeDasharray: `0 ${circumference}` }}
                  animate={{ strokeDasharray: `${segmentCirc} ${circumference}` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.1 }}
                />
              );
            })}
          </svg>

          {/* Central content circle text layout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
            <span className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold leading-none mb-1">
              {centerLabel}
            </span>
            <span className="text-xs font-bold text-neutral-800 leading-tight uppercase max-w-[80px] break-words">
              {centerValue}
            </span>
          </div>
        </div>
      </div>

      {/* Legend Indicators */}
      <div className="mt-4 space-y-2">
        {data.map((item) => (
          <div key={item.label} className="flex justify-between items-center text-xs">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="font-sans text-neutral-500 font-medium">{item.label}</span>
            </div>
            <span className="font-mono font-bold text-neutral-700">
              {Math.round(item.percentage)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
