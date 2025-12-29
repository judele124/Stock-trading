// components/StockChart/StockPriceInfo.tsx
import React from "react";
import { HistoricalData } from "../../../contexts/StockContext";

interface StockPriceInfoProps {
  symbol: string;
  chartData: HistoricalData[];
}

const StockPriceInfo: React.FC<StockPriceInfoProps> = ({
  symbol,
  chartData,
}) => {
  const priceChange =
    chartData.length >= 2
      ? chartData[chartData.length - 1].close - chartData[0].close
      : 0;

  const percentChange =
    chartData.length >= 2 ? (priceChange / chartData[0].close) * 100 : 0;

  return (
    <div>
      <h2 className="text-xl font-medium">{symbol} Price Chart</h2>
      <div className="flex items-center gap-2 mt-1">
        <span
          className={`text-lg font-medium ${
            priceChange >= 0 ? "text-success" : "text-error"
          }`}
        >
          $
          {chartData.length > 0
            ? chartData[chartData.length - 1].close.toFixed(2)
            : "0.00"}
        </span>
        <span
          className={`text-sm ${
            priceChange >= 0 ? "text-success" : "text-error"
          }`}
        >
          {priceChange >= 0 ? "+" : ""}
          {priceChange.toFixed(2)} ({percentChange.toFixed(2)}%)
        </span>
      </div>
    </div>
  );
};

export default StockPriceInfo;
