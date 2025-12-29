import { FinnhubApi, FinnhubWebSocketCallback } from "./FinnhubApi";
import { PolygonApi } from "./PolygonApi";
import { AlphaVantageApi } from "./AlphaVantageApi";
import { redisClient } from "../utils/RedisClient";
import {
  StockOrCryptoQuote,
  NewsArticle,
  HistoricalDataBar,
  CachedApiResponse,
  ApiProvider,
} from "./types";
import {
  mapResolutionForAlpha,
  mapResolutionForFinnhub,
  mapResolutionForPolygon,
} from "../utils/mapResolution";
import { StockSearchResult } from "./types";

interface ApiRateLimits {
  perMinute: number;
  perDay?: number;
}

type ApiRateLimitsConfig = {
  [key: string]: ApiRateLimits;
};

const FREE_TIER_RATE_LIMITS: ApiRateLimitsConfig = {
  POLYGON: { perMinute: 5 },
  FINNHUB: { perMinute: 60 },
  ALPHAVANTAGE: { perMinute: 5, perDay: 500 },
};

const CACHE_TTL_ALL_STOCKS_QUOTES_SECONDS = 5 * 60;
const CACHE_TTL_ALL_NEWS_SECONDS = 10 * 60;
const CACHE_TTL_QUOTE_SECONDS = 5 * 60;
const CACHE_TTL_NEWS_SECONDS = 15 * 60;
const CACHE_TTL_HISTORICAL_SECONDS = 24 * 60 * 60;
const CACHE_TTL_TECHNICAL_INDICATORS_SECONDS = 6 * 60 * 60;
const CACHE_TTL_SEARCH_RESULTS_SECONDS = 24 * 60 * 60;

export class ApiManager {
  private finnhubApi: FinnhubApi;
  private polygonApi: PolygonApi;
  private alphaVantageApi: AlphaVantageApi;

  // מזהים של intervals לניקוי
  private minuteIntervalId: NodeJS.Timeout | null = null;
  private dayIntervalId: NodeJS.Timeout | null = null;

  private requestCounters: {
    [key: string]: {
      minute: number;
      day: number;
      lastMinuteReset: number;
      lastDayReset: number;
    };
  } = {
    POLYGON: {
      minute: 0,
      day: 0,
      lastMinuteReset: Date.now(),
      lastDayReset: Date.now(),
    },
    FINNHUB: {
      minute: 0,
      day: 0,
      lastMinuteReset: Date.now(),
      lastDayReset: Date.now(),
    },
    ALPHAVANTAGE: {
      minute: 0,
      day: 0,
      lastMinuteReset: Date.now(),
      lastDayReset: Date.now(),
    },
  };

  private static instance: ApiManager;

  private constructor() {
    this.finnhubApi = new FinnhubApi();
    this.polygonApi = new PolygonApi();
    this.alphaVantageApi = new AlphaVantageApi();

    this;

    this.minuteIntervalId = setInterval(
      () => this.resetMinuteCounters(),
      60 * 1000
    );
    this.dayIntervalId = setInterval(
      () => this.resetDayCounters(),
      24 * 60 * 60 * 1000
    );
  }

  public static getInstance(): ApiManager {
    if (!ApiManager.instance) {
      ApiManager.instance = new ApiManager();
    }
    return ApiManager.instance;
  }

  // פונקציה לניקוי intervals
  public destroy(): void {
    if (this.minuteIntervalId) {
      clearInterval(this.minuteIntervalId);
      this.minuteIntervalId = null;
    }
    if (this.dayIntervalId) {
      clearInterval(this.dayIntervalId);
      this.dayIntervalId = null;
    }
  }

  private resetMinuteCounters(): void {
    const now = Date.now();
    for (const api in this.requestCounters) {
      if (now - this.requestCounters[api].lastMinuteReset >= 60 * 1000) {
        this.requestCounters[api].minute = 0;
        this.requestCounters[api].lastMinuteReset = now;
        console.log(`Reset minute counter for ${api}`);
      }
    }
  }

  // תיקון הלוגיקה של איפוס יומי
  private resetDayCounters(): void {
    const now = Date.now();
    const oneDayInMs = 24 * 60 * 60 * 1000;

    for (const api in this.requestCounters) {
      const lastReset = this.requestCounters[api].lastDayReset;

      if (now - lastReset >= oneDayInMs) {
        this.requestCounters[api].day = 0;
        this.requestCounters[api].lastDayReset = now;
        console.log(`Reset day counter for ${api}`);
      }
    }
  }

  private canMakeRequest(apiName: ApiProvider): boolean {
    const apiLimitPerMinute = FREE_TIER_RATE_LIMITS[apiName]?.perMinute || 0;
    const apiLimitPerDay = FREE_TIER_RATE_LIMITS[apiName]?.perDay;

    const currentMinuteRequests = this.requestCounters[apiName].minute;
    const currentDayRequests = this.requestCounters[apiName].day;

    const canMakeMinuteRequest = currentMinuteRequests <= apiLimitPerMinute;
    const canMakeDayRequest =
      apiLimitPerDay === undefined || currentDayRequests <= apiLimitPerDay;

    if (!canMakeMinuteRequest) {
      console.warn(
        `Rate limit hit for ${apiName}: ${currentMinuteRequests}/${apiLimitPerMinute} req/min. Waiting for reset.`
      );
    }
    if (!canMakeDayRequest) {
      console.warn(
        `Daily rate limit hit for ${apiName}: ${currentDayRequests}/${apiLimitPerDay} req/day. Waiting for reset.`
      );
    }

    return canMakeMinuteRequest && canMakeDayRequest;
  }

  private incrementRequestCounter(apiName: ApiProvider): void {
    if (this.requestCounters[apiName]) {
      this.requestCounters[apiName].minute++;
      this.requestCounters[apiName].day++;
      console.log(
        `API ${apiName} requests: Minute ${this.requestCounters[apiName].minute}, Day ${this.requestCounters[apiName].day}`
      );
    }
  }

  // שיטה לבדיקת תקפות cache - מחליפה את הבדיקה הקיימת
  private isCacheValid<T>(
    cachedData: CachedApiResponse<T> | null,
    ttlSeconds: number
  ): boolean {
    if (!cachedData) return false;
    return Date.now() / 1000 - cachedData.cachedAt < ttlSeconds;
  }

  // שיטה לשמירה ב-cache
  private async saveToCache<T>(
    key: string,
    data: T,
    ttlSeconds: number
  ): Promise<void> {
    try {
      await redisClient.set(
        key,
        { data, cachedAt: Date.now() / 1000 },
        ttlSeconds
      );
    } catch (error) {
      throw new Error(`Failed to save to cache: ${error}`);
    }
  }

  public connectFinnhubWebSocket(
    symbols: string[],
    callback: FinnhubWebSocketCallback
  ): void {
    this.finnhubApi.connectWebSocket(symbols, callback);
  }

  public disconnectFinnhubWebSocket(): void {
    this.finnhubApi.disconnectWebSocket();
  }

  public async getQuoteBySymbol(
    symbol: string
  ): Promise<StockOrCryptoQuote | null> {
    const cacheKey = `quote:${symbol}`;

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<StockOrCryptoQuote>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_QUOTE_SECONDS)) {
        console.log(`Serving quote for ${symbol} from Redis cache.`);
        return cachedData!.data;
      }

      let quote: StockOrCryptoQuote | null = null;

      // ניסיון עם Finnhub
      if (this.canMakeRequest("FINNHUB")) {
        try {
          console.log(
            `Attempting to fetch quote for ${symbol} from Finnhub...`
          );
          quote = await this.finnhubApi.getQuote(symbol);

          if (quote) {
            this.incrementRequestCounter("FINNHUB");
            await this.saveToCache(cacheKey, quote, CACHE_TTL_QUOTE_SECONDS);
            return quote;
          }
        } catch (error) {
          throw new Error(`Error fetching quote from Finnhub: ${error}`);
        }
      }

      // ניסיון עם Polygon
      if (!quote && this.canMakeRequest("POLYGON")) {
        try {
          console.log(
            `Attempting to fetch quote for ${symbol} from Polygon (EOD)...`
          );
          const polygonQuotes = await this.polygonApi.getQuote([symbol]);

          if (polygonQuotes && polygonQuotes.length > 0) {
            quote = polygonQuotes[0];
            this.incrementRequestCounter("POLYGON");
            await this.saveToCache(cacheKey, quote, CACHE_TTL_QUOTE_SECONDS);
            return quote;
          }
        } catch (error) {
          throw new Error(`Error fetching quote from Polygon: ${error}`);
        }
      }

      // ניסיון עם Alpha Vantage
      if (!quote && this.canMakeRequest("ALPHAVANTAGE")) {
        try {
          console.log(
            `Attempting to fetch quote for ${symbol} from Alpha Vantage (EOD)...`
          );
          quote = await this.alphaVantageApi.getQuote(symbol);

          if (quote) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(cacheKey, quote, CACHE_TTL_QUOTE_SECONDS);
            return quote;
          }
        } catch (error) {
          throw new Error(`Error fetching quote from Alpha Vantage: ${error}`);
        }
      }

      console.warn(`Failed to fetch quote for ${symbol} from all APIs.`);
      return null;
    } catch (error) {
      throw new Error(`Error in getQuoteBySymbol: ${error}`);
    }
  }

  public async getHistoricalDataBySymbol(
    symbol: string,
    resolution:
      | "1min"
      | "5min"
      | "15min"
      | "30min"
      | "60min"
      | "daily"
      | "weekly"
      | "monthly"
      | "D"
      | "W"
      | "M",
    from: string,
    to: string
  ): Promise<HistoricalDataBar[] | null> {
    // const cacheKey = `historical:${symbol}:${resolution}:${from}:${to}`;
    const cacheKey = `historical:${symbol}:${resolution}`;

    const fromSec =
      typeof from === "number"
        ? from
        : Math.floor(new Date(String(from)).getTime() / 1000);
    const toSec =
      typeof to === "number"
        ? to
        : Math.floor(new Date(String(to)).getTime() / 1000);

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<HistoricalDataBar[]>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_HISTORICAL_SECONDS)) {
        console.log(`Serving historical data for ${symbol} from Redis cache.`);
        return cachedData!.data;
      }

      let data: HistoricalDataBar[] = [];

      // ניסיון עם Alpha Vantage
      if (this.canMakeRequest("ALPHAVANTAGE")) {
        const { func, interval } = mapResolutionForAlpha(resolution);
        try {
          console.log(
            "Attempting to fetch historical data from Alpha Vantage..."
          );
          data = await this.alphaVantageApi.getHistoricalData(
            symbol,
            func,
            interval,
            "compact"
          );

          if (data && data.length > 0) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(
              cacheKey,
              data,
              CACHE_TTL_HISTORICAL_SECONDS
            );
            return data;
          }
        } catch (error) {
          throw new Error(
            `Error fetching historical data from Alpha Vantage: ${error}`
          );
        }
      }

      // ניסיון עם Polygon
      if (data.length === 0 && this.canMakeRequest("POLYGON")) {
        try {
          console.log("Attempting to fetch historical data from Polygon...");
          const { multiplier, timespan } = mapResolutionForPolygon(resolution);

          data = await this.polygonApi.getHistoricalData(
            symbol,
            timespan,
            multiplier,
            // from.split("T")[0],
            // to.split("T")[0]
            Math.floor(new Date(String(from)).getTime() / 1000),
            Math.floor(new Date(String(to)).getTime() / 1000)
          );

          if (data && data.length > 0) {
            this.incrementRequestCounter("POLYGON");
            await this.saveToCache(
              cacheKey,
              data,
              CACHE_TTL_HISTORICAL_SECONDS
            );
            return data;
          }
        } catch (error) {
          throw new Error(
            `Error fetching historical data from Polygon: ${error}`
          );
        }
      }

      // ניסיון עם Finnhub
      if (data.length === 0 && this.canMakeRequest("FINNHUB")) {
        try {
          console.log("Attempting to fetch historical data from Finnhub...");
          const finnhubFrom =
            typeof from === "string"
              ? Math.floor(new Date(from).getTime() / 1000)
              : (from as number);
          const finnhubTo =
            typeof to === "string"
              ? Math.floor(new Date(to).getTime() / 1000)
              : (to as number);

          const finnhubResolution = mapResolutionForFinnhub(resolution);

          data = await this.finnhubApi.getHistoricalData(
            symbol,
            finnhubResolution,
            finnhubFrom,
            finnhubTo
          );

          if (data && data.length > 0) {
            this.incrementRequestCounter("FINNHUB");
            await this.saveToCache(
              cacheKey,
              data,
              CACHE_TTL_HISTORICAL_SECONDS
            );
            return data;
          }
        } catch (error) {
          throw new Error(
            `Error fetching historical data from Finnhub: ${error}`
          );
        }
      }

      console.warn(
        `Failed to fetch historical data for ${symbol} from all APIs.`
      );
      return null;
    } catch (error) {
      throw new Error(`Error in getHistoricalDataBySymbol: ${error}`);
    }
  }

  public async getCompanyNewsBySymbol(
    symbol: string
  ): Promise<NewsArticle[] | null> {
    const cacheKey = `news:${symbol}`;

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<NewsArticle[]>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_NEWS_SECONDS)) {
        console.log(`Serving news for ${symbol} from Redis cache.`);
        return cachedData!.data;
      }

      let news: NewsArticle[] = [];

      // ניסיון עם Finnhub
      if (this.canMakeRequest("FINNHUB")) {
        try {
          console.log("Attempting to fetch company news from Finnhub...");
          news = await this.finnhubApi.getCompanyNews(symbol);

          if (news && news.length > 0) {
            this.incrementRequestCounter("FINNHUB");
            await this.saveToCache(cacheKey, news, CACHE_TTL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Finnhub: ${error}`);
        }
      }

      // ניסיון עם Polygon
      if (news.length === 0 && this.canMakeRequest("POLYGON")) {
        try {
          console.log("Attempting to fetch company news from Polygon...");
          news = await this.polygonApi.getCompanyNews(symbol);

          if (news && news.length > 0) {
            this.incrementRequestCounter("POLYGON");
            await this.saveToCache(cacheKey, news, CACHE_TTL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Polygon: ${error}`);
        }
      }

      // ניסיון עם Alpha Vantage
      if (news.length === 0 && this.canMakeRequest("ALPHAVANTAGE")) {
        try {
          console.log("Attempting to fetch company news from Alpha Vantage...");
          news = await this.alphaVantageApi.getCompanyNews([symbol]);

          if (news && news.length > 0) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(cacheKey, news, CACHE_TTL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Alpha Vantage: ${error}`);
        }
      }

      console.warn(`Failed to fetch company news for ${symbol} from all APIs.`);
      return null;
    } catch (error) {
      throw new Error(`Error in getCompanyNewsBySymbol: ${error}`);
    }
  }

  public async getTechnicalIndicatorBySymbol(
    symbol: string,
    indicator: string,
    interval: string,
    timePeriod?: number
  ): Promise<any> {
    const cacheKey = `tech_indicator:${symbol}:${indicator}:${interval}:${
      timePeriod || ""
    }`;

    try {
      const cachedData = await redisClient.get<CachedApiResponse<any>>(
        cacheKey
      );

      if (
        this.isCacheValid(cachedData, CACHE_TTL_TECHNICAL_INDICATORS_SECONDS)
      ) {
        console.log(
          `Serving technical indicator for ${symbol} from Redis cache.`
        );
        return cachedData!.data;
      }

      if (this.canMakeRequest("ALPHAVANTAGE")) {
        try {
          console.log(
            "Attempting to fetch technical indicator from Alpha Vantage..."
          );
          const data = await this.alphaVantageApi.getTechnicalIndicator(
            symbol,
            indicator,
            interval,
            timePeriod
          );

          if (data) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(
              cacheKey,
              data,
              CACHE_TTL_TECHNICAL_INDICATORS_SECONDS
            );
            return data;
          }
        } catch (error) {
          throw new Error(
            `Error fetching technical indicator from Alpha Vantage: ${error}`
          );
        }
      }

      console.warn(
        `Failed to fetch technical indicator for ${symbol} from Alpha Vantage.`
      );
      return null;
    } catch (error) {
      throw new Error(`Error in getTechnicalIndicatorBySymbol: ${error}`);
    }
  }

  private async getPopularSymbols(): Promise<string[]> {
    return [
      "AAPL",
      "MSFT",
      "GOOGL",
      "AMZN",
      "TSLA",
      "NVDA",
      "META", // שונה מ-FB
      "NFLX",
      "BRK.A",
      "JPM",
      "V",
      "PYPL",
      "ADBE",
      "CRM",
    ];
  }

  // פונקציה נפרדת לקבלת quote ישירות מ-API ללא cache/fallback
  private async getDirectQuoteFromApi(
    symbol: string,
    apiName: ApiProvider
  ): Promise<StockOrCryptoQuote | null> {
    try {
      switch (apiName) {
        case "FINNHUB":
          return await this.finnhubApi.getQuote(symbol);
        case "POLYGON":
          const quotes = await this.polygonApi.getQuote([symbol]);
          return quotes && quotes.length > 0 ? quotes[0] : null;
        case "ALPHAVANTAGE":
          return await this.alphaVantageApi.getQuote(symbol);
        default:
          return null;
      }
    } catch (error) {
      throw new Error(`Error fetching quote from ${apiName}: ${error}`);
    }
  }

  public async getAllStocksQuotes(): Promise<StockOrCryptoQuote[] | null> {
    const cacheKey = `all_stocks_quotes`;

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<StockOrCryptoQuote[]>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_ALL_STOCKS_QUOTES_SECONDS)) {
        console.log(`Serving all stocks quotes from Redis cache.`);
        return cachedData!.data;
      }

      const popularSymbols = await this.getPopularSymbols();
      let allQuotes: StockOrCryptoQuote[] = [];

      // ניסיון עם Polygon (batch request)
      if (this.canMakeRequest("POLYGON")) {
        try {
          console.log(
            "Attempting to fetch ALL stocks quotes from Polygon (batch, EOD)..."
          );
          allQuotes = await this.polygonApi.getQuote(popularSymbols);

          if (allQuotes && allQuotes.length > 0) {
            this.incrementRequestCounter("POLYGON");
            await this.saveToCache(
              cacheKey,
              allQuotes,
              CACHE_TTL_ALL_STOCKS_QUOTES_SECONDS
            );
            return allQuotes;
          }
        } catch (error) {
          throw new Error(`Error fetching all quotes from Polygon: ${error}`);
        }
      }

      // ניסיון עם Finnhub (individual requests)
      if (allQuotes.length === 0 && this.canMakeRequest("FINNHUB")) {
        try {
          console.log(
            "Attempting to fetch ALL stocks quotes from Finnhub (individual, Real-time if available)..."
          );

          const finnhubPromises = popularSymbols.map((symbol) =>
            this.getDirectQuoteFromApi(symbol, "FINNHUB")
          );
          const finnhubResults = await Promise.all(finnhubPromises);

          allQuotes = finnhubResults.filter(
            (q) => q !== null
          ) as StockOrCryptoQuote[];

          if (allQuotes.length > 0) {
            this.incrementRequestCounter("FINNHUB");
            await this.saveToCache(
              cacheKey,
              allQuotes,
              CACHE_TTL_ALL_STOCKS_QUOTES_SECONDS
            );
            return allQuotes;
          }
        } catch (error) {
          throw new Error(`Error fetching all quotes from Finnhub: ${error}`);
        }
      }

      // ניסיון עם Alpha Vantage (individual requests)
      if (allQuotes.length === 0 && this.canMakeRequest("ALPHAVANTAGE")) {
        try {
          console.log(
            "Attempting to fetch ALL stocks quotes from Alpha Vantage (individual, EOD)..."
          );

          const alphaVantagePromises = popularSymbols.map((symbol) =>
            this.getDirectQuoteFromApi(symbol, "ALPHAVANTAGE")
          );
          const alphaVantageResults = await Promise.all(alphaVantagePromises);

          allQuotes = alphaVantageResults.filter(
            (q) => q !== null
          ) as StockOrCryptoQuote[];

          if (allQuotes.length > 0) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(
              cacheKey,
              allQuotes,
              CACHE_TTL_ALL_STOCKS_QUOTES_SECONDS
            );
            return allQuotes;
          }
        } catch (error) {
          throw new Error(
            `Error fetching all quotes from Alpha Vantage: ${error}`
          );
        }
      }

      console.warn("Failed to fetch all stocks quotes from any API.");
      return null;
    } catch (error) {
      throw new Error(`Error in getAllStocksQuotes: ${error}`);
    }
  }

  public async getAllNews(): Promise<NewsArticle[] | null> {
    const cacheKey = `all_news`;

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<NewsArticle[]>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_ALL_NEWS_SECONDS)) {
        console.log(`Serving all news from Redis cache.`);
        return cachedData!.data;
      }

      let news: NewsArticle[] = [];

      // ניסיון עם Finnhub
      if (this.canMakeRequest("FINNHUB")) {
        try {
          console.log("Attempting to fetch ALL general news from Finnhub...");
          news = await this.finnhubApi.getNews("general");

          if (news && news.length > 0) {
            this.incrementRequestCounter("FINNHUB");
            await this.saveToCache(cacheKey, news, CACHE_TTL_ALL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Finnhub: ${error}`);
        }
      }

      // ניסיון עם Polygon
      if (news.length === 0 && this.canMakeRequest("POLYGON")) {
        try {
          console.log("Attempting to fetch ALL general news from Polygon...");
          news = await this.polygonApi.getCompanyNews(undefined, 50);

          if (news && news.length > 0) {
            this.incrementRequestCounter("POLYGON");
            await this.saveToCache(cacheKey, news, CACHE_TTL_ALL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Polygon: ${error}`);
        }
      }

      // ניסיון עם Alpha Vantage
      if (news.length === 0 && this.canMakeRequest("ALPHAVANTAGE")) {
        try {
          console.log(
            "Attempting to fetch ALL general news from Alpha Vantage..."
          );
          news = await this.alphaVantageApi.getCompanyNews(
            [],
            undefined,
            undefined,
            50
          );

          if (news && news.length > 0) {
            this.incrementRequestCounter("ALPHAVANTAGE");
            await this.saveToCache(cacheKey, news, CACHE_TTL_ALL_NEWS_SECONDS);
            return news;
          }
        } catch (error) {
          throw new Error(`Error fetching news from Alpha Vantage: ${error}`);
        }
      }

      console.warn("Failed to fetch all general news from any API.");
      return null;
    } catch (error) {
      throw new Error(`Error in getAllNews: ${error}`);
    }
  }

  public async searchBySymbol(
    symbol: string
  ): Promise<StockSearchResult[] | null> {
    const cacheKey = `search:${symbol}`;

    try {
      const cachedData = await redisClient.get<
        CachedApiResponse<StockSearchResult[]>
      >(cacheKey);

      if (this.isCacheValid(cachedData, CACHE_TTL_SEARCH_RESULTS_SECONDS)) {
        console.log(`Serving search results from Redis cache.`);
        return cachedData!.data;
      }

      let quotes: StockSearchResult[] | null = null;
      let provider: ApiProvider | null = null;
      if (this.canMakeRequest("FINNHUB")) {
        quotes = await this.finnhubApi.search(symbol);
        provider = "FINNHUB";
      } else if (this.canMakeRequest("POLYGON")) {
        quotes = await this.polygonApi.search(symbol);
        provider = "POLYGON";
      } else if (this.canMakeRequest("ALPHAVANTAGE")) {
        quotes = await this.alphaVantageApi.search(symbol);
        provider = "ALPHAVANTAGE";
      } else {
        console.info("Failed to fetch search results from any API.");
        return null;
      }

      this.incrementRequestCounter(provider);
      await this.saveToCache(
        cacheKey,
        quotes,
        CACHE_TTL_SEARCH_RESULTS_SECONDS
      );
      return quotes;
    } catch (error) {
      throw new Error(`Error searching by symbol: ${error}`);
    }
  }
}
