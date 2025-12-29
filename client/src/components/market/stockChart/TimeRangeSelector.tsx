// components/StockChart/TimeRangeSelector.tsx
import React from "react";
import { RESOLUTIONS, Resolutions } from "../../../contexts/StockContext";

interface TimeRangeSelectorProps {
  selectedRange: Resolutions;
  onRangeChange: (range: Resolutions) => void;
}

const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  selectedRange,
  onRangeChange,
}) => {
  return (
    <div className="flex flex-row w-full sm:w-fit overflow-x-auto gap-1 bg-white/5 rounded-lg p-1 shadow-inner shadow-black sm:shadow-none scrollBarNone">
      {RESOLUTIONS.map((range) => (
        <button
          key={range}
          className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
            selectedRange === range
              ? "bg-primary text-white"
              : "hover:bg-white/5"
          }`}
          onClick={() => onRangeChange(range)}
        >
          {range.length < 2
            ? range
            : range.length <= 4
            ? range.slice(0, 2)
            : range.slice(0, 3)}
        </button>
      ))}
    </div>
  );
};

export default TimeRangeSelector;
