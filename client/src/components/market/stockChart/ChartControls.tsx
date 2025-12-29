// components/StockChart/ChartControls.tsx
import React from "react";
import { Resolutions } from "../../../contexts/StockContext";
import ChartTypeSelector from "./ChartTypeSelector";
import TimeRangeSelector from "./TimeRangeSelector";

interface ChartControlsProps {
  chartType: "line" | "candlestick";
  selectedRange: Resolutions;
  onChartTypeChange: (type: "line" | "candlestick") => void;
  onRangeChange: (range: Resolutions) => void;
}

const ChartControls: React.FC<ChartControlsProps> = ({
  chartType,
  selectedRange,
  onChartTypeChange,
  onRangeChange,
}) => {
  return (
    <div className="flex flex-col gap-2 w-full sm:w-fit">
      <ChartTypeSelector
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
      />
      <TimeRangeSelector
        selectedRange={selectedRange}
        onRangeChange={onRangeChange}
      />
    </div>
  );
};

export default ChartControls;
