// components/StockChart/PriceDisplay.tsx
import { PriceMetrics } from "../../../types/chart.types";

interface PriceDisplayProps {
  symbol: string;
  metrics: PriceMetrics;
  className?: string;
}

const PriceDisplay: React.FC<PriceDisplayProps> = ({
  symbol,
  metrics,
  className = "",
}) => {
  const { currentPrice, priceChange, percentChange, isPositive } = metrics;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex font-semibold items-baseline gap-3">
        <span className="text-2xl text-white">{symbol}</span>
        <span className="text-2xl text-white">${currentPrice.toFixed(2)}</span>
      </div>
      <div
        className={`flex items-center gap-1 text-sm font-medium ${
          isPositive ? "text-green-400" : "text-red-400"
        }`}
      >
        <p className="text-white">Total Change</p>
        <span>
          {isPositive ? "+" : ""}${priceChange.toFixed(2)}
        </span>
        <span>
          ({isPositive ? "+" : ""}
          {percentChange.toFixed(2)}%)
        </span>
      </div>
    </div>
  );
};

export default PriceDisplay;
