// hooks/useChartData.ts
import { useState, useEffect, useMemo } from "react";
import { OHLCData, TimeResolution } from "../../../../types/chart.types";
import { useStock } from "../../../../contexts/StockContext";
import { getFromToDetailed } from "../../../../utils/getFromToDetailed";

export const useChartData = (symbol: string, resolution: TimeResolution) => {
  const [data, setData] = useState<OHLCData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getHistoricalData } = useStock();

  const fetchData = useMemo(
    () => async () => {
      try {
        setIsLoading(true);
        setError(null);
        const { from, to } = getFromToDetailed("weekly");
        const result = await getHistoricalData(symbol, resolution, from, to);
        setData(result || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data");
        setData([]);
      } finally {
        setIsLoading(false);
      }
    },
    [symbol, resolution, getHistoricalData]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};
