import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { useStock } from "../contexts/StockContext";
import { useUser } from "../contexts/UserContext";
import StockChart from "../components/market/stockChart/StockChart";
import TradeForm from "../components/demo-trading/TradeForm";
import SearchStockOrCrypto from "../components/search/SearchStockOrCrypto";

const DemoTrading: React.FC = () => {
  const [activeSymbol, setActiveSymbol] = useState("AAPL");
  const [trades, setTrades] = useState<any[]>([]);
  const { user } = useUser();
  const { popularStocks } = useStock();

  useEffect(() => {
    // Load trades from localStorage
    if (user) {
      const savedTrades = localStorage.getItem(`trades-${user.id}`);
      if (savedTrades) {
        setTrades(JSON.parse(savedTrades));
      }
    }
  }, [user]);

  const handleSelectStock = (symbol: string) => {
    setActiveSymbol(symbol);
  };

  const handleTrade = (trade: any) => {
    const updatedTrades = [trade, ...trades];
    setTrades(updatedTrades);

    if (user) {
      localStorage.setItem(`trades-${user.id}`, JSON.stringify(updatedTrades));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 flex flex-wrap gap-2 mb-6">
          {popularStocks.map((symbol) => (
            <button
              key={symbol}
              className={`px-2 py-1 rounded-full text-sm transition-colors duration-200 border ${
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
        <SearchStockOrCrypto />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <StockChart symbol={activeSymbol} />

          <div className="card">
            <h2 className="text-xl font-medium mb-4">Trade History</h2>

            {trades.length === 0 ? (
              <div className="text-center py-8 text-white/70">
                <p>No trades yet. Make your first trade!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-3 font-medium text-white/70">
                        Date & Time
                      </th>
                      <th className="text-left p-3 font-medium text-white/70">
                        Symbol
                      </th>
                      <th className="text-left p-3 font-medium text-white/70">
                        Type
                      </th>
                      <th className="text-right p-3 font-medium text-white/70">
                        Quantity
                      </th>
                      <th className="text-right p-3 font-medium text-white/70">
                        Price
                      </th>
                      <th className="text-right p-3 font-medium text-white/70">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {trades.slice(0, 10).map((trade) => (
                      <tr
                        key={trade.id}
                        className="border-b border-white/5 hover:bg-white/5"
                      >
                        <td className="p-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-white/70">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(trade.timestamp)}</span>
                          </div>
                        </td>
                        <td className="p-3 font-medium">{trade.symbol}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              trade.type === "buy"
                                ? "bg-success/20 text-success"
                                : "bg-error/20 text-error"
                            }`}
                          >
                            {trade.type === "buy" ? "Buy" : "Sell"}
                          </span>
                        </td>
                        <td className="p-3 text-right">{trade.quantity}</td>
                        <td className="p-3 text-right">
                          ${trade.price.toFixed(2)}
                        </td>
                        <td className="p-3 text-right font-medium">
                          ${trade.total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div>
          <TradeForm symbol={activeSymbol} onTrade={handleTrade} />

          <div className="card mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-medium">Account Summary</h2>
            </div>

            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-white/5">
                <div className="text-sm text-white/70 mb-1">
                  Available Balance
                </div>
                <div className="text-2xl font-medium">
                  ${user?.demoBalance.toLocaleString() || "0.00"}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white/5">
                <div className="text-sm text-white/70 mb-1">Total Trades</div>
                <div className="text-xl font-medium">{trades.length}</div>
                <div className="text-sm text-white/70 mt-1 flex justify-between">
                  <span>
                    Buy: {trades.filter((t) => t.type === "buy").length}
                  </span>
                  <span>
                    Sell: {trades.filter((t) => t.type === "sell").length}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white/5">
                <div className="text-sm text-white/70 mb-1">Trading Power</div>
                <div className="text-xl font-medium">
                  ${(user?.demoBalance || 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoTrading;
