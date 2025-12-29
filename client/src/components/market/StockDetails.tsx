import React, { useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Info, Clock } from "lucide-react";
import { useStock, StockData } from "../../contexts/StockContext";
import { useWatchlist } from "../../contexts/WatchlistContext";

interface StockDetailsProps {
  symbol: string;
}

const StockDetails: React.FC<StockDetailsProps> = ({ symbol = "App" }) => {
  const { getStockData, loading } = useStock();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();

  const [stock, setStock] = useState<StockData | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getStockData(symbol);
        console.log("fetchData", res);

        setStock(res);
      } catch (error) {
        console.error("Error fetching stock data:", error);
      }
    };
    fetchData();
  }, [symbol]);

  useEffect(() => {
    setInWatchlist(isInWatchlist(symbol));
  }, [symbol, isInWatchlist]);

  const handleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(symbol);
    } else {
      addToWatchlist(symbol);
    }
    setInWatchlist(!inWatchlist);
  };

  useEffect(() => {
    console.log("stockAAAAAAAAA", stock);
  }, [stock]);
  // לא מציגים כלום עד שהנתונים מוכנים
  if (!stock || loading) {
    return (
      <div className="card animate-pulse-slow">
        <div className="h-6 w-36 bg-white/10 rounded mb-4"></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-16 bg-white/5 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  // רק כאן אנחנו מציגים את הקומפונטה עם הנתונים
  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-medium"></h2>
          <div className="flex items-center gap-2 text-2xl font-medium">
            <p>
              {stock.name} ({stock.symbol})
            </p>
            <span className="">${stock.price.toFixed(2)}</span>
          </div>
          <div
            className={`flex items-center gap-2 mt-2 ${
              stock.change >= 0 ? "text-success" : "text-error"
            }`}
          >
            <p className="text-white">Daily Change</p>
            <span className="flex items-center w-fit">
              {stock.change >= 0 ? (
                <ArrowUp className="h-4 w-4 mr-1" />
              ) : (
                <ArrowDown className="h-4 w-4 mr-1" />
              )}
              {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <button
          className={`btn ${
            inWatchlist ? "btn-secondary" : "btn-primary"
          } text-xs p-0.5 sm:text-lg sm:p-1.5`}
          onClick={handleWatchlist}
        >
          {inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 flex items-center gap-1 mb-1">
            <Clock className="h-3 w-3" />
            <span>Market Cap</span>
          </div>
          <div className="font-medium">
            ${(stock.marketCap! / 1000000000).toFixed(2)}B
          </div>
        </div>

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 flex items-center gap-1 mb-1">
            <Info className="h-3 w-3" />
            <span>Volume</span>
          </div>
          <div className="font-medium">
            {(stock.volume! / 1000000).toFixed(2)}M
          </div>
        </div>

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 flex items-center gap-1 mb-1">
            <ArrowUp className="h-3 w-3" />
            <span>High</span>
          </div>
          <div className="font-medium">${stock.high!.toFixed(2)}</div>
        </div>

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 flex items-center gap-1 mb-1">
            <ArrowDown className="h-3 w-3" />
            <span>Low</span>
          </div>
          <div className="font-medium">${stock.low!.toFixed(2)}</div>
        </div>

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 mb-1">Open</div>
          <div className="font-medium">${stock.open!.toFixed(2)}</div>
        </div>

        {/* <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 mb-1">Previous Close</div>
          <div className="font-medium">${stock.previousClose!.toFixed(2)}</div>
        </div> */}

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 mb-1">52W High</div>
          <div className="font-medium">${(stock.high! * 1.2).toFixed(2)}</div>
        </div>

        <div className="p-3 rounded-lg bg-white/5">
          <div className="text-sm text-white/70 mb-1">52W Low</div>
          <div className="font-medium">${(stock.low! * 0.8).toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default StockDetails;
