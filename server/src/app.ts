import express from "express";
import cors from "cors";
import { ApiManager } from "./api/ApiManeger";
import { FinnhubWebSocketCallback } from "./api/FinnhubApi";
import { StockOrCryptoQuote } from "./api/types";
import "dotenv/config";
import http from "http";
import { Server as SocketIoServer } from "socket.io";
import dotenv from "dotenv";
import { errorHandler } from "./utils/errorHandler";

dotenv.config();

const app = express();
const port = process.env.PORT;
const server = http.createServer(app);
const io = new SocketIoServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const apiManager = ApiManager.getInstance();
app.use(cors());
app.use(express.json());

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("A user connected via WebSocket");

  const symbolsToWatch = ["AAPL", "MSFT", "BINANCE:BTCUSDT"]; // Example symbols for WebSocket
  const realTimeCallback: FinnhubWebSocketCallback = (
    quote: StockOrCryptoQuote
  ) => {
    socket.emit("stock_update", quote);
  };

  apiManager.connectFinnhubWebSocket(symbolsToWatch, realTimeCallback);

  socket.on("disconnect", () => {
    console.log("User disconnected from WebSocket");
  });
});

/**
 * Route: /api/stocks/all
 * Fetches general stock quotes (initial UI data).
 */
app.get("/api/stocks/all", async (req, res) => {
  console.log("API Call: /api/stocks/all");
  try {
    const stocks = await apiManager.getAllStocksQuotes();
    res.json(stocks);
  } catch (error) {
    console.error("Error in /api/stocks/all:", error);
    res.status(500).json({ message: "Failed to fetch all stocks quotes." });
  }
});

/**
 * Route: /api/news/all
 * Fetches general news (initial UI data).
 */
app.get("/api/news/all", async (req, res) => {
  console.log("API Call: /api/news/all");
  try {
    const news = await apiManager.getAllNews();
    res.json(news);
  } catch (error) {
    console.error("Error in /api/news/all:", error);
    res.status(500).json({ message: "Failed to fetch all news." });
  }
});

/**
 * Route: /api/stock/:symbol/quote
 * Fetches specific stock/crypto quote.
 */
app.get("/api/stock/:symbol/quote", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  console.log(`API Call: /api/stock/${symbol}/quote`);
  try {
    const quote = await apiManager.getQuoteBySymbol(symbol);
    if (quote) {
      res.json(quote);
    } else {
      res.status(404).json({ message: `Quote for ${symbol} not found.` });
    }
  } catch (error) {
    console.error(`Error in /api/stock/${symbol}/quote:`, error);
    res.status(500).json({ message: `Failed to fetch quote for ${symbol}.` });
  }
});

/**
 * Route: /api/stock/:symbol/news
 * Fetches news for a specific company/symbol.
 */
app.get("/api/stock/:symbol/news", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  console.log(`API Call: /api/stock/${symbol}/news`);
  try {
    const news = await apiManager.getCompanyNewsBySymbol(symbol);
    res.json(news);
  } catch (error) {
    console.error(`Error in /api/stock/${symbol}/news:`, error);
    res.status(500).json({ message: `Failed to fetch news for ${symbol}.` });
  }
});

app.get("/api/stock/search", async (req, res) => {
  const symbol = (req.query.symbol as string).toUpperCase();
  console.log(`API Call: /api/stock/search?symbol=${symbol}`);
  try {
    const stock = await apiManager.searchBySymbol(symbol);
    res.json(stock);
  } catch (error) {
    console.error(`Error in /api/stock/search?symbol=${symbol}:`, error);
    res.status(500).json({ message: `Failed to fetch news for ${symbol}.` });
  }
});

/**
 * Route: /api/stock/:symbol/historical
 * Fetches historical data.
 * Example usage: /api/stock/AAPL/historical?resolution=daily&from=2023-01-01&to=2023-12-31
 */
app.get("/api/stock/:symbol/historical", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const { resolution, from, to } = req.query;
  console.log(
    `API Call: /api/stock/${symbol}/historical with resolution=${resolution}, from=${from}, to=${to}`
  );

  if (!resolution || !from || !to) {
    return res.status(400).json({
      message: "Missing required query parameters: resolution, from, to.",
    });
  }

  try {
    const historicalData = await apiManager.getHistoricalDataBySymbol(
      symbol,
      resolution as any,
      from as string,
      to as string
    );
    res.json(historicalData);
  } catch (error) {
    console.error(`Error in /api/stock/${symbol}/historical:`, error);
    res
      .status(500)
      .json({ message: `Failed to fetch historical data for ${symbol}.` });
  }
});

/**
 * Route: /api/stock/:symbol/technical-indicator
 * Fetches technical indicators (Alpha Vantage specific).
 * Example: /api/stock/IBM/technical-indicator?indicator=RSI&interval=daily
 */
app.get("/api/stock/:symbol/technical-indicator", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const { indicator, interval, timePeriod } = req.query;
  console.log(
    `API Call: /api/stock/${symbol}/technical-indicator with indicator=${indicator}, interval=${interval}`
  );

  if (!indicator || !interval) {
    return res.status(400).json({
      message: "Missing required query parameters: indicator, interval.",
    });
  }

  try {
    const data = await apiManager.getTechnicalIndicatorBySymbol(
      symbol,
      indicator as string,
      interval as string,
      timePeriod ? parseInt(timePeriod as string) : undefined
    );
    if (data) {
      res.json(data);
    } else {
      res.status(404).json({
        message: `Technical indicator ${indicator} for ${symbol} not found.`,
      });
    }
  } catch (error) {
    console.error(`Error in /api/stock/${symbol}/technical-indicator:`, error);
    res
      .status(500)
      .json({ message: `Failed to fetch technical indicator for ${symbol}.` });
  }
});

app.use(errorHandler);

server.listen(port, () => {
  console.log(`Backend server listening on port ${port}`);
  console.log(`Access these routes:`);
  console.log(`  http://localhost:${port}/api/stocks/all`);
  console.log(`  http://localhost:${port}/api/news/all`);
  console.log(`  http://localhost:${port}/api/stock/AAPL/quote`);
  console.log(`  http://localhost:${port}/api/stock/AAPL/news`);
  console.log(
    `  http://localhost:${port}/api/stock/AAPL/historical?resolution=daily&from=2024-01-01&to=2024-01-31`
  );
  console.log(
    `  http://localhost:${port}/api/stock/IBM/technical-indicator?indicator=RSI&interval=daily`
  );
});
