// components/StockChart/StockChart.tsx
import React, { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  TimeScale,
  TimeSeriesScale, // Add this import
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import {
  CandlestickController,
  CandlestickElement,
  OhlcController,
  OhlcElement,
} from "chartjs-chart-financial";
import "chartjs-adapter-date-fns";

import { ChartType, TimeResolution } from "../../../types/chart.types";
import { useChartData } from "./hooks/useChartData";
import { usePriceMetrics } from "./hooks/usePriceMetrics";
import { useChartConfiguration } from "./hooks/useChartConfiguration";

import PriceDisplay from "./PriceDisplay";
import ChartControls from "./ChartControls";
import ChartContainer from "./ChartContainer";
import LoadingChart from "./LoadingChart";
import { ChartErrorBoundary } from "./ErrorBoundary";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  TimeScale,
  TimeSeriesScale, // Important: Register TimeSeriesScale
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  CandlestickController,
  CandlestickElement,
  OhlcController,
  OhlcElement
);

interface StockChartProps {
  symbol: string;
  defaultResolution?: TimeResolution;
  defaultChartType?: ChartType;
  className?: string;
  height?: string;
}

const StockChart: React.FC<StockChartProps> = ({
  symbol,
  defaultResolution = "D",
  defaultChartType = "line",
  className = "",
  height = "h-72",
}) => {
  const [selectedResolution, setSelectedResolution] =
    useState<TimeResolution>(defaultResolution);
  const [chartType, setChartType] = useState<ChartType>(defaultChartType);

  const { data, isLoading, error } = useChartData(symbol, selectedResolution);
  const metrics = usePriceMetrics(data);
  const { options, data: chartData } = useChartConfiguration(
    data,
    symbol,
    chartType,
    metrics
  );

  if (error) {
    return (
      <div className="card h-72 flex items-center justify-center">
        <div className="text-center text-red-400">
          <p className="text-lg font-medium mb-2">Error Loading Chart</p>
          <p className="text-sm opacity-75">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingChart />;
  }

  return (
    <ChartErrorBoundary>
      <div className={`card ${className}`}>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <PriceDisplay symbol={symbol} metrics={metrics} />
          <ChartControls
            chartType={chartType}
            selectedRange={selectedResolution}
            onChartTypeChange={setChartType}
            onRangeChange={setSelectedResolution}
          />
        </div>

        <ChartContainer
          chartType={chartType}
          options={options}
          data={chartData}
          height={height}
        />
      </div>
    </ChartErrorBoundary>
  );
};

export default StockChart;
