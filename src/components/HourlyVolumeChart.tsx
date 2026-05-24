import React from "react";
import { motion } from "motion/react";
import { formatEuros } from "../utils/dataMapper";
import { HourlySlot } from "../types";

interface HourlyVolumeChartProps {
  data: HourlySlot[];
  id: string;
}

export const HourlyVolumeChart: React.FC<HourlyVolumeChartProps> = ({ data, id }) => {
  const maxVal = Math.max(
    ...data.flatMap(d => [d.current, d.yesterday]),
    50
  );

  return (
    <div id={id} className="bg-white border border-neutral-200 rounded-lg p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">
          Tramo Horario Sales Volume
        </h4>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 bg-primary rounded-[2px]" />
            <span className="text-xs font-sans text-neutral-400 font-medium">Actual</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 bg-neutral-200 rounded-[2px]" />
            <span className="text-xs font-sans text-neutral-400 font-medium">Ayer</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 h-48 items-end pt-4 select-none">
        {data.map((item, index) => {
          const currentHeightPercent = maxVal > 0 ? (item.current / maxVal) * 100 : 0;
          const yesterdayHeightPercent = maxVal > 0 ? (item.yesterday / maxVal) * 100 : 0;

          return (
            <div key={item.slot} className="flex flex-col items-center h-full justify-between">
              {/* Tooltip heights display */}
              <div className="text-center font-mono text-[10px] text-neutral-400 h-4 invisible md:visible">
                {item.current > 0 && formatEuros(item.current)}
              </div>

              {/* Pair of comparison columns */}
              <div className="flex items-end space-x-2 w-full justify-center flex-1 h-32 py-2">
                {/* Yesterday column bar (gray) */}
                <div className="w-6 md:w-8 bg-neutral-100 rounded-[2px] h-full flex items-end relative group">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${yesterdayHeightPercent}%` }}
                    transition={{ duration: 0.8, delay: index * 0.05 }}
                    className="w-full bg-neutral-200 hover:bg-neutral-300 rounded-[2px] transition-colors"
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-neutral-800 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                    Ayer: {formatEuros(item.yesterday)}
                  </div>
                </div>

                {/* Current column bar (orange) */}
                <div className="w-6 md:w-8 bg-neutral-100 rounded-[2px] h-full flex items-end relative group">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${currentHeightPercent}%` }}
                    transition={{ duration: 0.8, delay: index * 0.05 + 0.1 }}
                    className="w-full bg-primary hover:bg-[#ff7a21] rounded-[2px] transition-colors"
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-neutral-800 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                    Hoy: {formatEuros(item.current)}
                  </div>
                </div>
              </div>

              {/* Slot Name */}
              <span className="text-[10px] md:text-xs font-semibold text-neutral-400 uppercase tracking-wide mt-2">
                {item.slot}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
