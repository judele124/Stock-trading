// src/api/FinnhubApi.ts
import axios from "axios";
import WebSocket from "ws";
import { API_KEYS } from "../config/apiKeys";
import { StockOrCryptoQuote, NewsArticle, HistoricalDataBar } from "./types";
import { StockSearchResult } from "../types";

export interface FinnhubWebSocketCallback {
  (data: StockOrCryptoQuote): void;
}

export class FinnhubApi {
  private baseUrl: string = "https://finnhub.io/api/v1";
  private wsBaseUrl: string = "wss://ws.finnhub.io";
  private apiKey: string = API_KEYS.FINNHUB;
  private wsClient: WebSocket | null = null;
  private wsCallbacks: Map<string, FinnhubWebSocketCallback> = new Map();

  constructor() {
    if (!this.apiKey) {
      console.warn("Finnhub API key is not set.");
    }
  }

  // WebSocket
  public connectWebSocket(
    symbols: string[],
    callback: FinnhubWebSocketCallback
  ): void {
    if (this.wsClient && this.wsClient.readyState === WebSocket.OPEN) {
      symbols.forEach((symbol) => {
        this.subscribeToSymbol(symbol);
        this.wsCallbacks.set(symbol, callback);
      });
      return;
    }

    this.wsClient = new WebSocket(`${this.wsBaseUrl}?token=${this.apiKey}`);

    this.wsClient.onopen = () => {
      console.log("Finnhub WebSocket Connected.");
      symbols.forEach((symbol) => {
        this.subscribeToSymbol(symbol);
        this.wsCallbacks.set(symbol, callback);
      });
    };

    this.wsClient.onmessage = (event) => {
      const message = JSON.parse(event.data.toString());
      if (message.type === "trade" && message.data && message.data.length > 0) {
        message.data.forEach((trade: any) => {
          const symbol = trade.s;
          const quote: StockOrCryptoQuote = {
            symbol: symbol,
            price: trade.p,
            change: 0,
            changePercent: 0,
            timestamp: Math.floor(trade.t / 1000),
            volume: trade.v,
          };
          const cb = this.wsCallbacks.get(symbol);
          if (cb) {
            cb(quote);
          }
        });
      } else if (message.type === "error") {
        console.error("Finnhub WS Error:", message.msg);
      }
    };

    this.wsClient.onclose = (event) => {
      console.log("Finnhub WebSocket Disconnected:", event.code, event.reason);
      this.wsClient = null;
      this.wsCallbacks.clear();
    };

    this.wsClient.onerror = (error) => {
      console.error("Finnhub WebSocket Error:", error);
    };
  }

  public disconnectWebSocket(): void {
    if (this.wsClient) {
      this.wsClient.close();
      this.wsClient = null;
      this.wsCallbacks.clear();
      console.log("Finnhub WebSocket explicitly disconnected.");
    }
  }

  private subscribeToSymbol(symbol: string): void {
    if (this.wsClient && this.wsClient.readyState === WebSocket.OPEN) {
      const subscribeMessage = JSON.stringify({
        type: "subscribe",
        symbol: symbol,
      });
      this.wsClient.send(subscribeMessage);
      console.log(`Subscribed to Finnhub WebSocket for ${symbol}`);
    } else {
      console.warn(
        `Cannot subscribe to ${symbol}. Finnhub WebSocket not open.`
      );
    }
  }

  // http requests
  public async getQuote(symbol: string): Promise<StockOrCryptoQuote | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: { symbol, token: this.apiKey },
      });
      const data = response.data;
      if (data && data.c) {
        return {
          symbol: symbol,
          price: data.c,
          change: data.d,
          changePercent: data.dp,
          timestamp: data.t,
          high: data.h,
          low: data.l,
          open: data.o,
          close: data.pc,
        };
      }
      return null;
    } catch (error) {
      console.error(
        `Error fetching Finnhub quote for ${symbol}:`,
        (error as any).response?.data || error
      );
      return null;
    }
  }

  public async getHistoricalData(
    symbol: string,
    resolution: string,
    from: number,
    to: number
  ): Promise<HistoricalDataBar[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/stock/candle`, {
        params: { symbol, resolution, from, to, token: this.apiKey },
      });
      const data = response.data;
      if (data && data.s === "ok" && data.c && data.t) {
        return data.c.map((_: any, index: number) => ({
          timestamp: data.t[index],
          open: data.o[index],
          high: data.h[index],
          low: data.l[index],
          close: data.c[index],
          volume: data.v[index],
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Finnhub historical data for ${symbol}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getNews(
    category: string,
    symbol?: string,
    minId?: number
  ): Promise<NewsArticle[]> {
    try {
      const params: any = { category, token: this.apiKey };
      if (symbol) {
        params.symbol = symbol;
      }
      if (minId) {
        params.minId = minId;
      }
      const response = await axios.get(`${this.baseUrl}/news`, { params });
      const data = response.data;

      if (Array.isArray(data)) {
        return data.map((item: any) => ({
          id: item.id.toString(),
          headline: item.headline,
          summary: item.summary,
          url: item.url,
          image: item.image,
          source: item.source,
          publishedAt: item.datetime,
          symbols: symbol ? [symbol] : [],
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Finnhub news for category '${category}' (symbol: ${
          symbol || "N/A"
        }):`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getCompanyNews(symbol: string): Promise<NewsArticle[]> {
    const now = Math.floor(Date.now() / 1000);
    const sevenDaysAgo = now - 7 * 24 * 60 * 60;
    try {
      const response = await axios.get(`${this.baseUrl}/company-news`, {
        params: {
          symbol: symbol,
          from: new Date(sevenDaysAgo * 1000).toISOString().split("T")[0],
          to: new Date(now * 1000).toISOString().split("T")[0],
          token: this.apiKey,
        },
      });
      const data = response.data;
      if (Array.isArray(data)) {
        return data.map((item: any) => ({
          id: item.id.toString(),
          headline: item.headline,
          summary: item.summary,
          url: item.url,
          image: item.image,
          source: item.source,
          publishedAt: item.datetime,
          symbols: [symbol],
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Finnhub company news for ${symbol}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async search(
    STOCK_SYMBOL: string
  ): Promise<StockSearchResult[] | null> {
    const url = `${this.baseUrl}/search?q=${STOCK_SYMBOL}&token=${this.apiKey}`;
    try {
      console.log(`[Finnhub] Sending request: ${this.baseUrl}`);
      const { data: response } = await axios.get(url);
      if (!response || !response.result) {
        return null;
      }
      return response.result.map((item: any) => ({
        symbol: item.symbol,
        name: item.description,
        type: item.type || "Unknown",
        region: "US", // Finnhub default
        currency: "USD", // default
      }));
    } catch (error: any) {
      console.error("[Finnhub] Request failed:", error.message);
      throw new Error(`Finnhub search failed for symbol ${STOCK_SYMBOL}`);
    }
  }
}
