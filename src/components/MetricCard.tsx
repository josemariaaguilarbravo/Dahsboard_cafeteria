import React from "react";
import { motion } from "motion/react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  subtext?: string;
  changePercent?: number | string; // e.g. "+5% vs yesterday" or positive string
  progress?: number; // e.g. 38.7 for progress bar
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  subtext,
  changePercent,
  progress,
  className = ""
}) => {
  const isPositive = typeof changePercent === "string" 
    ? !changePercent.includes("-") 
    : (changePercent && changePercent >= 0);

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between hover:shadow-sm transition-shadow ${className}`}
    >
      <div>
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-2">
          {title}
        </span>
        <h3 className="text-3xl font-bold font-sans text-neutral-800 tracking-tight">
          {value}
        </h3>
      </div>

      <div className="mt-4">
        {progress !== undefined && (
          <div>
            <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden mb-1.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="bg-primary h-full rounded-full"
              />
            </div>
            <div className="flex justify-end">
              <span className="text-xs font-semibold font-mono text-neutral-500">
                {progress}%
              </span>
            </div>
          </div>
        )}

        {changePercent && (
          <div className="flex items-center space-x-1.5">
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-neutral-400" />
            )}
            <span className={`text-xs font-semibold font-mono ${isPositive ? "text-orange-500" : "text-neutral-500"}`}>
              {changePercent}
            </span>
            {subtext && <span className="text-xs text-neutral-400 font-sans">{subtext}</span>}
          </div>
        )}

        {!changePercent && subtext && (
          <span className="text-xs font-sans text-neutral-400 font-medium tracking-tight">
            {subtext}
          </span>
        )}
      </div>
    </motion.div>
  );
};
