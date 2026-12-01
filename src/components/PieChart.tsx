import React, { useState } from 'react';

export interface PieChartItem {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface PieChartProps {
  items: PieChartItem[];
  totalAmount: number;
  currencyPrefix?: string;
  size?: number;
}

export const PieChart: React.FC<PieChartProps> = ({
  items,
  totalAmount,
  currencyPrefix = 'RM',
  size = 220
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (items.length === 0 || totalAmount <= 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 text-xs">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center mb-2">
          <span className="font-mono text-slate-300">0%</span>
        </div>
        <span>No spending data available to display pie chart.</span>
      </div>
    );
  }

  // Calculate slice angles for SVG donut/pie
  const radius = 80;
  const innerRadius = 50; // Donut hole
  const center = size / 2;

  let cumulativeAngle = -90; // Start at top (12 o'clock)

  const slices = items.map((item, index) => {
    const sliceAngle = (item.amount / totalAmount) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + sliceAngle;
    cumulativeAngle = endAngle;

    // Convert degrees to radians
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    // Outer arc points
    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    // Inner arc points
    const ix1 = center + innerRadius * Math.cos(endRad);
    const iy1 = center + innerRadius * Math.sin(endRad);
    const ix2 = center + innerRadius * Math.cos(startRad);
    const iy2 = center + innerRadius * Math.sin(startRad);

    const largeArcFlag = sliceAngle > 180 ? 1 : 0;

    // Single item takes full circle
    const isSingleFull = items.length === 1 || sliceAngle >= 359.99;

    let pathD = '';
    if (isSingleFull) {
      pathD = `
        M ${center} ${center - radius}
        A ${radius} ${radius} 0 1 1 ${center} ${center + radius}
        A ${radius} ${radius} 0 1 1 ${center} ${center - radius}
        M ${center} ${center - innerRadius}
        A ${innerRadius} ${innerRadius} 0 1 0 ${center} ${center + innerRadius}
        A ${innerRadius} ${innerRadius} 0 1 0 ${center} ${center - innerRadius}
        Z
      `;
    } else {
      pathD = `
        M ${x1} ${y1}
        A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}
        L ${ix1} ${iy1}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix2} ${iy2}
        Z
      `;
    }

    return {
      ...item,
      pathD,
      index,
      midAngle: startAngle + sliceAngle / 2
    };
  });

  const activeItem = hoveredIndex !== null ? items[hoveredIndex] : null;

  return (
    <div className="flex flex-col md:flex-row items-center justify-around gap-6">
      {/* SVG Interactive Donut/Pie Chart */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
        >
          {slices.map((slice) => {
            const isHovered = hoveredIndex === slice.index;
            return (
              <path
                key={slice.name}
                d={slice.pathD}
                fill={slice.color}
                className="transition-all duration-200 cursor-pointer"
                style={{
                  transformOrigin: `${center}px ${center}px`,
                  transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                  filter: isHovered ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.15))' : 'none',
                  opacity: hoveredIndex !== null && !isHovered ? 0.6 : 1
                }}
                onMouseEnter={() => setHoveredIndex(slice.index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}
        </svg>

        {/* Center Label inside Donut Hole */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
          {activeItem ? (
            <>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate max-w-[90px]">
                {activeItem.name}
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 leading-tight">
                {activeItem.percentage.toFixed(1)}%
              </span>
              <span className="text-[10px] font-mono text-purple-700 font-semibold">
                {currencyPrefix} {activeItem.amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Total
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 leading-tight">
                {currencyPrefix} {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              <span className="text-[10px] text-slate-400">
                {items.length} Categories
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legend & Breakdown */}
      <div className="flex-1 w-full space-y-2">
        {items.map((item, idx) => {
          const isHovered = hoveredIndex === idx;
          return (
            <div
              key={item.name}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`p-2 rounded-lg flex items-center justify-between text-xs transition-colors cursor-pointer ${
                isHovered ? 'bg-purple-50/80 shadow-xs' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className={`truncate font-medium ${isHovered ? 'text-purple-900 font-semibold' : 'text-slate-700'}`}>
                  {item.name}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-right">
                <span className="font-semibold text-slate-900">
                  {currencyPrefix} {item.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-500 w-12 text-right">
                  {item.percentage.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
