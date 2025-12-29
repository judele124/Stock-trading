import { Resolutions } from "../contexts/StockContext";
// types/chart.types.ts
export interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export type ChartType = "line" | "candlestick";
export type TimeResolution = Resolutions;

export interface ChartConfig {
  responsive: boolean;
  maintainAspectRatio: boolean;
  plugins: any;
  scales: any;
  interaction: any;
  indexAxis?: string;
  elements: any;
}

export interface PriceMetrics {
  currentPrice: number;
  priceChange: number;
  percentChange: number;
  isPositive: boolean;
}
