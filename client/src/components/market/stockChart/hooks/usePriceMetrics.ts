// hooks/usePriceMetrics.ts
import { useMemo } from "react";
import { OHLCData, PriceMetrics } from "../../../../types/chart.types";

export const usePriceMetrics = (data: OHLCData[]): PriceMetrics => {
  return useMemo(() => {
    if (data.length < 2) {
      return {
        currentPrice: data[0]?.close || 0,
        priceChange: 0,
        percentChange: 0,
        isPositive: true,
      };
    }

    const currentPrice = data[data.length - 1].close;
    const previousPrice = data[0].close;
    const priceChange = currentPrice - previousPrice;
    const percentChange = (priceChange / previousPrice) * 100;

    return {
      currentPrice,
      priceChange,
      percentChange,
      isPositive: priceChange >= 0,
    };
  }, [data]);
};
