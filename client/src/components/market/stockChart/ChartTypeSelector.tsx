// components/StockChart/ChartTypeSelector.tsx
import React from "react";

interface ChartTypeSelectorProps {
  chartType: "line" | "candlestick";
  onChartTypeChange: (type: "line" | "candlestick") => void;
}

const ChartTypeSelector: React.FC<ChartTypeSelectorProps> = ({
  chartType,
  onChartTypeChange,
}) => {
  return (
    <div className="flex gap-1 bg-white/5 rounded-lg p-1">
      <button
        className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
          chartType === "line" ? "bg-primary text-white" : "hover:bg-white/5"
        }`}
        onClick={() => onChartTypeChange("line")}
      >
        Line
      </button>
      <button
        className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
          chartType === "candlestick"
            ? "bg-primary text-white"
            : "hover:bg-white/5"
        }`}
        onClick={() => onChartTypeChange("candlestick")}
      >
        Candles
      </button>
    </div>
  );
};

export default ChartTypeSelector;
