function mapResolutionForAlpha(resolution: string) {
  switch (resolution) {
    case "1min":
      return { func: "TIME_SERIES_INTRADAY", interval: "1min" };
    case "5min":
      return { func: "TIME_SERIES_INTRADAY", interval: "5min" };
    case "15min":
      return { func: "TIME_SERIES_INTRADAY", interval: "15min" };
    case "30min":
      return { func: "TIME_SERIES_INTRADAY", interval: "30min" };
    case "60min":
      return { func: "TIME_SERIES_INTRADAY", interval: "60min" };
    case "D":
    case "daily":
      return { func: "TIME_SERIES_DAILY" };
    case "W":
    case "weekly":
      return { func: "TIME_SERIES_WEEKLY" };
    case "M":
    case "monthly":
      return { func: "TIME_SERIES_MONTHLY" };
    default:
      console.warn(
        `AlphaVantage: Unsupported resolution ${resolution}, falling back to daily`
      );
      return { func: "TIME_SERIES_DAILY" };
  }
}

// Polygon mapper
function mapResolutionForPolygon(resolution: string) {
  switch (resolution) {
    case "1min":
      return { multiplier: 1, timespan: "minute" };
    case "5min":
      return { multiplier: 5, timespan: "minute" };
    case "15min":
      return { multiplier: 15, timespan: "minute" };
    case "30min":
      return { multiplier: 30, timespan: "minute" };
    case "60min":
      return { multiplier: 60, timespan: "minute" };
    case "D":
    case "daily":
      return { multiplier: 1, timespan: "day" };
    case "W":
    case "weekly":
      return { multiplier: 1, timespan: "week" };
    case "M":
    case "monthly":
      return { multiplier: 1, timespan: "month" };
    default:
      console.warn(
        `Polygon: Unsupported resolution ${resolution}, falling back to day`
      );
      return { multiplier: 1, timespan: "day" };
  }
}

// Finnhub mapper
function mapResolutionForFinnhub(resolution: string): string {
  switch (resolution) {
    case "1min":
      return "1";
    case "5min":
      return "5";
    case "15min":
      return "15";
    case "30min":
      return "30";
    case "60min":
      return "60";
    case "D":
    case "daily":
      return "D";
    case "W":
    case "weekly":
      return "W";
    case "M":
    case "monthly":
      return "M";
    default:
      console.warn(
        `Finnhub: Unsupported resolution ${resolution}, falling back to D`
      );
      return "D";
  }
}

export {
  mapResolutionForAlpha,
  mapResolutionForPolygon,
  mapResolutionForFinnhub,
};
