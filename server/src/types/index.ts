export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
  source: string;
}

export interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
  sentiment?: "positive" | "negative" | "neutral";
}

export interface CurrencyData {
  from: string;
  to: string;
  rate: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

export type StockSearchResult = {
  symbol: string;
  name: string;
  type: string;
  region: string;
  currency: string;
};

export enum ApiProvider {
  ALPHA_VANTAGE = "ALPHA_VANTAGE",
  FINNHUB = "FINNHUB",
  POLYGON = "POLYGON",
}

export interface ApiConfig {
  provider: ApiProvider;
  baseURL: string;
  apiKey: string;
  rateLimit: {
    requests: number;
    windowMs: number;
  };
}

export interface ApiResponse<T> {
  data: T | null;
  success: boolean;
  error?: string;
  provider: ApiProvider;
  timestamp: number;
  fromCache?: boolean;
}
