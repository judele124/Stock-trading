// src/api/PolygonApi.ts
import axios from "axios";
import { API_KEYS } from "../config/apiKeys";
import { StockOrCryptoQuote, NewsArticle, HistoricalDataBar } from "./types";
import { StockSearchResult } from "./types";

export class PolygonApi {
  private baseUrl: string = "https://api.polygon.io";
  private apiKey: string = API_KEYS.POLYGON;

  constructor() {
    if (!this.apiKey) {
      console.warn("Polygon API key is not set.");
    }
  }

  public async getQuote(symbols: string[]): Promise<StockOrCryptoQuote[]> {
    try {
      const results: StockOrCryptoQuote[] = [];
      for (const symbol of symbols) {
        const response = await axios.get(
          `${this.baseUrl}/v2/aggs/ticker/${symbol}/prev`,
          {
            params: {
              apiKey: this.apiKey,
            },
          }
        );

        if (
          response.data &&
          response.data.results &&
          response.data.results.length > 0
        ) {
          const data = response.data.results[0];
          results.push({
            symbol: symbol,
            price: data.c,
            change: data.c - data.o,
            changePercent: ((data.c - data.o) / data.o) * 100,
            timestamp: data.t / 1000,
            open: data.o,
            high: data.h,
            low: data.l,
            close: data.c,
            volume: data.v,
          });
        }
      }
      return results;
    } catch (error) {
      console.error(
        `Error fetching Polygon quote for symbols ${symbols.join(", ")}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getHistoricalData(
    symbol: string,
    timespan: string,
    multiplier: number,
    from: number,
    to: number
  ): Promise<HistoricalDataBar[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/v2/aggs/ticker/${symbol}/range/${multiplier}/${timespan}/${from}/${to}`,
        {
          params: {
            adjusted: true,
            sort: "asc",
            limit: 50000,
            apiKey: this.apiKey,
          },
        }
      );

      const data = response.data;
      if (data && data.results && Array.isArray(data.results)) {
        return data.results.map((item: any) => ({
          timestamp: item.t / 1000,
          open: item.o,
          high: item.h,
          low: item.l,
          close: item.c,
          volume: item.v,
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Polygon historical data for ${symbol}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getCompanyNews(
    symbol?: string,
    limit: number = 10
  ): Promise<NewsArticle[]> {
    try {
      const params: any = {
        apiKey: this.apiKey,
        limit: limit,
        order: "desc",
        sort: "published_utc",
      };
      if (symbol) {
        params.ticker = symbol;
      }

      const response = await axios.get(`${this.baseUrl}/v2/reference/news`, {
        params,
      });
      const data = response.data;

      if (data && Array.isArray(data.results)) {
        return data.results.map((item: any) => ({
          id: item.id,
          headline: item.title,
          summary: item.description,
          url: item.article_url,
          image: item.image_url,
          source: item.publisher?.name || "N/A",
          publishedAt: new Date(item.published_utc).getTime() / 1000,
          symbols: item.tickers || [],
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Polygon news for symbol ${symbol || "N/A"}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async search(
    STOCK_SYMBOL: string
  ): Promise<StockSearchResult[] | null> {
    const url = `${this.baseUrl}/v3/reference/tickers?search=${STOCK_SYMBOL}&apiKey=${this.apiKey}`;
    try {
      console.log(`[Polygon] Sending request: ${this.baseUrl}`);
      const { data: response } = await axios.get(url);
      if (!response || !response.results) {
        return null;
      }
      return response.results.map((item: any) => ({
        symbol: item.ticker,
        name: item.name,
        type: item.market || "Unknown",
        region: item.locale?.toUpperCase() || "Unknown",
        currency: item.currency_name || "USD",
      }));
    } catch (error: any) {
      console.error("[Polygon] Request failed:", error.message);
      throw new Error(`Polygon search failed for symbol ${STOCK_SYMBOL}`);
    }
  }
}
