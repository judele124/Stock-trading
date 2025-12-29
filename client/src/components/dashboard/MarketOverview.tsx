import React, { useEffect } from "react";
import { ArrowUp, ArrowDown, TrendingUp, TrendingDown } from "lucide-react";
import { useStock, StockData } from "../../contexts/StockContext";
import { Link } from "react-router-dom";

const MarketOverview: React.FC = () => {
  const { stocks, trending, popularStocks, getStockData, loading, error } =
    useStock();

  useEffect(() => {
    console.log(stocks);
  }, [stocks]);

  if (loading) {
    return (
      <div className="card animate-pulse-slow h-64">
        <div className="h-6 w-36 bg-white/10 rounded mb-4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-white/5 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium">Market Overview</h2>
        <Link to="/market" className="text-sm text-primary hover:underline">
          View All
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {stocks.length > 0 &&
          stocks.map((stock) => (
            <Link
              key={stock.symbol}
              to={`/market?symbol=${stock.symbol}`}
              className="block p-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors duration-200"
            >
              <div className="flex justify-between text-sm items-start">
                <div>
                  <div className="font-medium">{stock?.symbol}</div>
                  <div className="text-sm text-white truncate max-w-[140px]">
                    {stock?.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">${stock.price.toFixed(2)}</div>
                  <div
                    className={`text-sm flex items-center justify-end ${
                      stock.change >= 0 ? "text-success" : "text-error"
                    }`}
                  >
                    {stock.change >= 0 ? (
                      <ArrowUp className="h-3 w-3 mr-1" />
                    ) : (
                      <ArrowDown className="h-3 w-3 mr-1" />
                    )}
                    {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}
                    %)
                  </div>
                </div>
              </div>
            </Link>
          ))}
      </div>

      <div className="mt-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-medium">Trending</h3>
          <div className="flex gap-1">
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
        </div>

        <div className="space-y-2">
          {trending.slice(0, 3).map((stock) => (
            <Link
              key={stock.symbol}
              to={`/market?symbol=${stock.symbol}`}
              className="flex justify-between items-center p-2 rounded-md hover:bg-white/5 transition-colors duration-200"
            >
              <div className="flex items-center gap-2">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    stock.change >= 0
                      ? "bg-success/20 text-success"
                      : "bg-error/20 text-error"
                  }`}
                >
                  {stock.change >= 0 ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="font-medium">{stock.symbol}</div>
                  <div className="text-xs text-white/70">{stock.name}</div>
                </div>
              </div>
              <div
                className={`text-sm ${
                  stock.change >= 0 ? "text-success" : "text-error"
                }`}
              >
                {stock.change >= 0 ? "+" : ""}
                {stock.changePercent.toFixed(2)}%
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketOverview;
