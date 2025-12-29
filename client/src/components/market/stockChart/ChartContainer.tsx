// components/StockChart/ChartContainer.tsx
import React, { memo } from "react";
import { Line, Chart } from "react-chartjs-2";
import { ChartType } from "../../../types/chart.types";

interface ChartContainerProps {
  chartType: ChartType;
  options: any;
  data: any;
  height?: string;
}

const ChartContainer: React.FC<ChartContainerProps> = memo(
  ({ chartType, options, data, height = "h-72" }) => {
    return (
      <div className={`${height} chart-container relative`}>
        {chartType === "line" ? (
          <Line options={options} data={data} className="" />
        ) : (
          <Chart type="candlestick" options={options} data={data} />
        )}
      </div>
    );
  }
);

ChartContainer.displayName = "ChartContainer";

export default ChartContainer;
