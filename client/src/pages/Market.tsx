import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter } from "lucide-react";
import { useStock } from "../contexts/StockContext";
import StockChart from "../components/market/stockChart/StockChart";
import StockDetails from "../components/market/StockDetails";
import StockNews from "../components/market/StockNews";
import SearchStockOrCrypto from "../components/search/SearchStockOrCrypto";

const Market: React.FC = () => {
  const [searchParams] = useSearchParams();
  const symbolParam = searchParams.get("symbol");
  const [activeSymbol, setActiveSymbol] = useState<string>(
    symbolParam || "AAPL"
  );
  const [showFilters, setShowFilters] = useState(false);

  const { popularStocks } = useStock();

  useEffect(() => {
    if (symbolParam) {
      setActiveSymbol(symbolParam);
    }
  }, [symbolParam]);

  const handleSelectStock = (symbol: string) => {
    setActiveSymbol(symbol);
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {popularStocks.map((symbol) => (
            <button
              key={symbol}
              className={`px-3 py-1 rounded-full text-sm transition-colors duration-200 border ${
                activeSymbol === symbol
                  ? "bg-primary border-primary text-white"
                  : "border-white/10 hover:bg-white/5"
              }`}
              onClick={() => handleSelectStock(symbol)}
            >
              {symbol}
            </button>
          ))}
        </div>

        <div className="flex w-full md:w-auto gap-2">
          <SearchStockOrCrypto />

          <button className="btn-ghost p-2 rounded-lg" onClick={toggleFilters}>
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="card p-4">
          <h2 className="text-lg font-medium mb-3">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-white/70 mb-1">
                Market Cap
              </label>
              <select className="input w-full">
                <option>All</option>
                <option>Large Cap ({">"}$10B)</option>
                <option>Mid Cap ($2B-$10B)</option>
                <option>Small Cap ({"<"}$2B)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">Sector</label>
              <select className="input w-full">
                <option>All Sectors</option>
                <option>Technology</option>
                <option>Healthcare</option>
                <option>Finance</option>
                <option>Consumer Goods</option>
                <option>Energy</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">
                Price Change
              </label>
              <select className="input w-full">
                <option>Any</option>
                <option>Positive Today</option>
                <option>Negative Today</option>
                <option>+5% or more</option>
                <option>-5% or more</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <StockChart symbol={activeSymbol} />
        <StockDetails symbol={activeSymbol} />
        <StockNews symbol={activeSymbol} />
      </div>
    </div>
  );
};

export default Market;
