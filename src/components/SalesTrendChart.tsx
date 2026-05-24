import React, { useState } from "react";
import { motion } from "motion/react";
import { formatEuros } from "../utils/dataMapper";

interface SalesPoint {
  dayName: string;
  totalSales: number;
}

interface SalesTrendChartProps {
  data: SalesPoint[];
  id: string;
}

export const SalesTrendChart: React.FC<SalesTrendChartProps> = ({ data, id }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-neutral-400 bg-white border border-neutral-200 rounded-lg">
        No hay datos de ventas disponibles
      </div>
    );
  }

  // Calculate coordinates for SVGs
  const height = 180;
  const width = 850;
  const paddingLeft = 50;
  const paddingRight = 50;
  const paddingTop = 30;
  const paddingBottom = 30;

  const maxVal = Math.max(...data.map(d => d.totalSales), 100);
  const minVal = 0;
  const range = maxVal - minVal;

  const points = data.map((d, index) => {
    const x =
      paddingLeft +
      (index / (data.length - 1 || 1)) * (width - paddingLeft - paddingRight);
    const y =
      height -
      paddingBottom -
      ((d.totalSales - minVal) / range) * (height - paddingTop - paddingBottom);
    return { x, y, ...d };
  });

  // Construct SVG paths
  const linePath = points.reduce((path, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    // Curve interpolation
    const prev = points[i - 1];
    const cpX1 = prev.x + (p.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (p.x - prev.x) / 2;
    const cpY2 = p.y;
    return `${path} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
  }, "");

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`
    : "";

  return (
    <div id={id} className="bg-white border border-neutral-200 rounded-lg p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">
          Tendencia de Ventas Diarias
        </h4>
        <span className="text-xs font-mono text-neutral-400">
          Últimos {data.length} días
        </span>
      </div>

      <div className="relative w-full overflow-x-auto select-none">
        <div className="min-w-[700px] h-[210px] relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full overflow-visible"
          >
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff8c42" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#ff8c42" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 0.5, 1].map((ratio, idx) => {
              const gridY =
                paddingTop + ratio * (height - paddingTop - paddingBottom);
              const gridValue = maxVal * (1 - ratio);
              return (
                <g key={`grid-${idx}`}>
                  <line
                    x1={paddingLeft}
                    y1={gridY}
                    x2={width - paddingRight}
                    y2={gridY}
                    stroke="#eeeeee"
                    strokeWidth="1.2"
                    strokeDasharray="4,4"
                  />
                  <text
                    x={paddingLeft - 8}
                    y={gridY + 4}
                    textAnchor="end"
                    className="font-mono text-[9px] fill-neutral-400 font-medium"
                  >
                    {formatEuros(gridValue)}
                  </text>
                </g>
              );
            })}

            {/* SVG Area Filled */}
            {areaPath && (
              <motion.path
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                d={areaPath}
                fill="url(#chartGradient)"
              />
            )}

            {/* SVG Line Drawn */}
            {linePath && (
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                d={linePath}
                fill="none"
                stroke="#ff8c42"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Interaction checkpoints */}
            {points.map((p, index) => {
              const isHovered = hoveredIndex === index;
              const isFeaturedHighlight = hoveredIndex === null && index === points.length - 5; // Highlight Wednesday style if nothing is hovered

              return (
                <g key={`data-pt-${index}`}>
                  {/* Invisible broad hover zone */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="24"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />

                  {/* Visual trigger point */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? "6" : "3"}
                    fill={isHovered || isFeaturedHighlight ? "#ff8c42" : "#ffffff"}
                    stroke="#ff8c42"
                    strokeWidth={isHovered ? "3" : "1.5"}
                    className="transition-all duration-150 pointer-events-none"
                  />

                  {/* Horizontal indicator highlight bar */}
                  {(isHovered || isFeaturedHighlight) && (
                    <g pointerEvents="none">
                      {/* Floating tooltip block above */}
                      <rect
                        x={p.x - 55}
                        y={p.y - 42}
                        width="110"
                        height="28"
                        rx="4"
                        fill="#1a1c1d"
                        className="shadow-md"
                      />
                      <polygon
                        points={`${p.x - 5},${p.y - 14} ${p.x + 5},${p.y - 14} ${p.x},${p.y - 8}`}
                        fill="#1a1c1d"
                      />
                      <text
                        x={p.x}
                        y={p.y - 24}
                        textAnchor="middle"
                        className="font-mono text-[10px] font-bold fill-white"
                      >
                        {formatEuros(p.totalSales)}
                      </text>
                    </g>
                  )}

                  {/* Day Axis label */}
                  <text
                    x={p.x}
                    y={height - 8}
                    textAnchor="middle"
                    className={`font-sans text-[10px] font-semibold tracking-wider ${
                      isHovered ? "fill-orange-500 font-bold" : "fill-neutral-400"
                    } select-none`}
                  >
                    {p.dayName.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
