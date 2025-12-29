import dotenv from "dotenv";

dotenv.config();

export const API_KEYS = {
  POLYGON: process.env.POLYGON_API_KEY || "",
  FINNHUB: process.env.FINNHUB_API_KEY || "",
  ALPHAVANTAGE: process.env.ALPHAVANTAGE_API_KEY || "",
};
