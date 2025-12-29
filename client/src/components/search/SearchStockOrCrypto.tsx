import React, { useState } from "react";
import { StockData, useStock } from "../../contexts/StockContext";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

const SearchStockOrCrypto = () => {
  const { searchStocks } = useStock();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StockData[] | null>([]);
  const navigate = useNavigate();

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.length >= 2) {
      const results = await searchStocks(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectStock = (symbol: string) => {
    setSearchQuery("");
    setSearchResults([]);
    navigate(`/market?symbol=${symbol}`);
  };

  return (
    <div className="flex-1 max-w-md relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 h-4 w-4" />
        <input
          type="text"
          placeholder="Search for stocks, indices, crypto..."
          className="input w-full pl-10 py-2 text-sm bg-white/5 border-white/10 focus:border-primary/50"
          value={searchQuery}
          onChange={handleSearch}
        />
      </div>

      {searchResults && searchResults.length > 0 && (
        <div className="absolute mt-1 w-full bg-surface border border-white/10 rounded-lg shadow-lg z-50 max-h-80 overflow-auto">
          {searchResults.map((stock) => (
            <div
              key={stock.symbol}
              className="p-3 hover:bg-white/5 cursor-pointer transition-colors duration-200"
              onClick={() => handleSelectStock(stock.symbol)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{stock.symbol}</div>
                  <div className="text-sm text-white/70 truncate">
                    {stock.name}
                  </div>
                </div>
                {/* <div
                      className={`text-${
                        stock.change >= 0 ? "success" : "error"
                      }`}
                    >
                      ${stock.price.toFixed(2)}
                    </div> */}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchStockOrCrypto;
