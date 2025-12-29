import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import axios from "axios";

const BASE_URL = "http://localhost:3000/api/stock";

export const RESOLUTIONS = [
  "1min",
  "5min",
  "15min",
  "30min",
  "60min",
  "D",
  "W",
  "M",
] as const;

export type Resolutions = (typeof RESOLUTIONS)[number];

export interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
  volume?: number;
  high?: number;
  name?: string;
  low?: number;
  open?: number;
  close?: number;
  previousClose?: number;
  marketCap?: number;
}

export interface HistoricalData {
  close: number;
  high: number;
  low: number;
  open: number;
  timestamp: number;
  volume: number;
}

interface StockContextType {
  stocks: StockData[];
  trending: StockData[];
  popularStocks: string[];
  getStockData: (symbol: string) => Promise<StockData | null>;
  getHistoricalData: (
    symbol: string,
    resolution: Resolutions,
    from: string,
    to: string
  ) => Promise<HistoricalData[] | null>;
  searchStocks: (query: string) => Promise<StockData[] | null>;
  loading: boolean;
  error: string | null;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export const StockProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [trending, setTrending] = useState<StockData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const popularStocks = [
    "AAPL",
    "MSFT",
    "GOOGL",
    "AMZN",
    "NVDA",
    "TSLA",
    "META",
    "BRK.A",
  ];

  useEffect(() => {
    const fetchStocks = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${BASE_URL}s/all`);
        console.log(response.data);

        setStocks(response.data);
        setTrending(response.data.slice(0, 5));
      } catch (err: any) {
        setError(err.message || "Failed to fetch stocks");
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, []);

  useEffect(() => {
    console.log("stocks", stocks);
  }, [stocks]);

  const getStockData = async (symbol: string): Promise<StockData | null> => {
    try {
      const response = await axios.get(`${BASE_URL}/${symbol}/quote`);
      // Validate that the response has the required properties
      console.log(response.data);

      return response.data;
    } catch (err) {
      console.error(err);
      return null; // Return null instead of a default object
    }
  };

  const getHistoricalData = async (
    symbol: string,
    resolution: Resolutions,
    from: string,
    to: string
  ): Promise<HistoricalData[] | null> => {
    try {
      const response = await axios.get(
        `${BASE_URL}/${symbol}/historical/?resolution=${resolution}&from=${from}&to=${to}`
      );
      return response.data;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const searchStocks = async (query: string): Promise<StockData[]> => {
    try {
      const response = await axios.get(`${BASE_URL}/search`, {
        params: { symbol: query },
      });
      console.log("response.data", response.data);

      return response.data;
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  return (
    <StockContext.Provider
      value={{
        stocks,
        trending,
        popularStocks,
        getStockData,
        getHistoricalData,
        searchStocks,
        loading,
        error,
      }}
    >
      {children}
    </StockContext.Provider>
  );
};

export const useStock = (): StockContextType => {
  const context = useContext(StockContext);
  if (context === undefined) {
    throw new Error("useStock must be used within a StockProvider");
  }
  return context;
};
