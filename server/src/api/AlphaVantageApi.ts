// src/api/AlphaVantageApi.ts
import axios from "axios";
import { API_KEYS } from "../config/apiKeys";
import { StockOrCryptoQuote, NewsArticle, HistoricalDataBar } from "./types";
import { StockSearchResult } from "./types";

export class AlphaVantageApi {
  private baseUrl: string = "https://www.alphavantage.co/query";
  private apiKey: string = API_KEYS.ALPHAVANTAGE;

  constructor() {
    if (!this.apiKey) {
      console.warn("Alpha Vantage API key is not set.");
    }
  }

  public async search(
    STOCK_SYMBOL: string
  ): Promise<StockSearchResult[] | null> {
    const url = `${this.baseUrl}?function=SYMBOL_SEARCH&keywords=${STOCK_SYMBOL}&apikey=${this.apiKey}`;
    try {
      console.log(`[AlphaVantage] Sending request: ${this.baseUrl}`);
      const { data: response } = await axios.get(url);
      if (!response || !response.bestMatches) {
        return null;
      }
      return response.bestMatches.map((item: any) => ({
        symbol: item["1. symbol"],
        name: item["2. name"],
        type: item["3. type"] || "Unknown",
        region: item["4. region"] || "Unknown",
        currency: item["8. currency"] || "USD",
      }));
    } catch (error: any) {
      console.error("[AlphaVantage] Request failed:", error.message);
      throw new Error(`AlphaVantage search failed for symbol ${STOCK_SYMBOL}`);
    }
  }

  public async getQuote(
    symbol: string,
    isCrypto: boolean = false
  ): Promise<StockOrCryptoQuote | null> {
    try {
      const functionName = isCrypto ? "DIGITAL_CURRENCY_DAILY" : "GLOBAL_QUOTE";
      const params: any = {
        function: functionName,
        symbol: symbol,
        apikey: this.apiKey,
      };
      if (isCrypto) {
        params.market = "USD";
      }

      const response = await axios.get(this.baseUrl, { params });
      const data = response.data;

      if (isCrypto && data["Time Series (Digital Currency Daily)"]) {
        const dailyData = data["Time Series (Digital Currency Daily)"];
        const latestDate = Object.keys(dailyData)[0];
        const latest = dailyData[latestDate];
        return {
          symbol: symbol,
          price: parseFloat(latest["4b. market cap (USD)"]),
          change: 0,
          changePercent: 0,
          timestamp: new Date(latestDate).getTime() / 1000,
          open: parseFloat(latest["1a. open (USD)"]),
          high: parseFloat(latest["2a. high (USD)"]),
          low: parseFloat(latest["3a. low (USD)"]),
          close: parseFloat(latest["4a. close (USD)"]),
          volume: parseFloat(latest["5. volume"]),
        };
      } else if (!isCrypto && data["Global Quote"]) {
        const quote = data["Global Quote"];
        if (quote["05. price"]) {
          return {
            symbol: quote["01. symbol"],
            price: parseFloat(quote["05. price"]),
            change: parseFloat(quote["09. change"]),
            changePercent: parseFloat(
              quote["10. change percent"].replace("%", "")
            ),
            timestamp:
              new Date(quote["07. latest trading day"]).getTime() / 1000,
            open: parseFloat(quote["02. open"]),
            high: parseFloat(quote["03. high"]),
            low: parseFloat(quote["04. low"]),
            volume: parseInt(quote["06. volume"]),
          };
        }
      }
      return null;
    } catch (error) {
      console.error(
        `Error fetching Alpha Vantage quote for ${symbol}:`,
        (error as any).response?.data || error
      );
      return null;
    }
  }

  public async getHistoricalData(
    symbol: string,
    func: string,
    interval: string | undefined,
    outputSize: "compact" | "full" = "compact"
  ): Promise<HistoricalDataBar[]> {
    try {
      const params: any = {
        function: func,
        symbol: symbol,
        apikey: this.apiKey,
        outputsize: outputSize,
      };
      if (interval && interval.includes("min")) {
        params.interval = interval;
      }

      const response = await axios.get(this.baseUrl, { params });
      const data = response.data;

      let timeSeriesKey: string = "";
      if (func === "TIME_SERIES_INTRADAY")
        timeSeriesKey = `Time Series (${interval!})`;
      else if (func === "TIME_SERIES_DAILY")
        timeSeriesKey = "Time Series (Daily)";
      else if (func === "TIME_SERIES_WEEKLY")
        timeSeriesKey = "Weekly Time Series";
      else if (func === "TIME_SERIES_MONTHLY")
        timeSeriesKey = "Monthly Time Series";

      if (data[timeSeriesKey]) {
        const historicalData: HistoricalDataBar[] = [];
        for (const date in data[timeSeriesKey]) {
          const item = data[timeSeriesKey][date];
          historicalData.push({
            timestamp: new Date(date).getTime() / 1000,
            open: parseFloat(item["1. open"]),
            high: parseFloat(item["2. high"]),
            low: parseFloat(item["3. low"]),
            close: parseFloat(item["4. close"]),
            volume: parseFloat(item["5. volume"]),
          });
        }
        return historicalData.reverse();
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Alpha Vantage historical data for ${symbol}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getCompanyNews(
    tickers: string[],
    timeFrom?: string,
    timeTo?: string,
    limit: number = 50
  ): Promise<NewsArticle[]> {
    try {
      const params: any = {
        function: "NEWS_SENTIMENT",
        apikey: this.apiKey,
        tickers: tickers.join(","),
        limit: limit,
      };
      if (timeFrom) params.time_from = timeFrom;
      if (timeTo) params.time_to = timeTo;

      const response = await axios.get(this.baseUrl, { params });
      const data = response.data;

      if (data && Array.isArray(data.feed)) {
        return data.feed.map((item: any) => ({
          id: item.url.replace(/[^a-zA-Z0-9]/g, ""),
          headline: item.title,
          summary: item.summary,
          url: item.url,
          image: item.banner_image,
          source: item.source,
          publishedAt:
            new Date(
              item.time_published.replace(
                /(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/,
                "$1-$2-$3T$4:$5:$6"
              )
            ).getTime() / 1000,
          symbols: item.tickers_sentiment
            ? item.tickers_sentiment.map((ts: any) => ts.ticker)
            : [],
        }));
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching Alpha Vantage news for tickers ${tickers.join(", ")}:`,
        (error as any).response?.data || error
      );
      return [];
    }
  }

  public async getTechnicalIndicator(
    symbol: string,
    functionName: string,
    interval: string,
    timePeriod?: number
  ): Promise<any> {
    try {
      const params: any = {
        function: functionName,
        symbol: symbol,
        interval: interval,
        apikey: this.apiKey,
        datatype: "json",
      };
      if (timePeriod) {
        params.time_period = timePeriod;
      }

      const response = await axios.get(this.baseUrl, { params });
      const data = response.data;

      const indicatorKey = Object.keys(data).find((key) =>
        key.startsWith("Technical Analysis:")
      );
      if (indicatorKey && data[indicatorKey]) {
        return data[indicatorKey];
      }
      return null;
    } catch (error) {
      console.error(
        `Error fetching Alpha Vantage technical indicator ${functionName} for ${symbol}:`,
        (error as any).response?.data || error
      );
      return null;
    }
  }
}
