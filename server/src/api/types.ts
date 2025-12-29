// src/api/types.ts

export interface StockOrCryptoQuote {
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

export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  url: string;
  image?: string;
  source: string;
  publishedAt: number;
  symbols?: string[];
}

export interface HistoricalDataBar {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
  currency: string;
}

export interface CachedApiResponse<T> {
  data: T;
  cachedAt: number;
}

export type ApiProvider = "POLYGON" | "FINNHUB" | "ALPHAVANTAGE";
