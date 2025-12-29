import React, { useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Info } from "lucide-react";
import { useStock, StockData } from "../../contexts/StockContext";
import { useUser } from "../../contexts/UserContext";

interface TradeFormProps {
  symbol: string;
  onTrade: (trade: any) => void;
}

const TradeForm: React.FC<TradeFormProps> = ({ symbol, onTrade }) => {
  const [stock, setStock] = useState<StockData | null>(null);
  const { getStockData } = useStock();
  const { user, updateDemoBalance } = useUser();

  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState<number>(1);
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [limitPrice, setLimitPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getStockData(symbol);
      setStock(data);
      if (data) {
        setLimitPrice(data.price);
      }
    };

    fetchData();

    // Refresh data every 15 seconds
    const intervalId = setInterval(fetchData, 15000);

    return () => clearInterval(intervalId);
  }, [symbol, getStockData]);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  const handleLimitPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      setLimitPrice(value);
    }
  };

  const getTotalCost = () => {
    if (!stock) return 0;
    return orderType === "market"
      ? stock.price * quantity
      : limitPrice * quantity;
  };

  const canTrade = () => {
    if (!user || !stock) return false;

    if (tradeType === "buy") {
      return getTotalCost() <= user.demoBalance;
    }

    // For selling, we'd need to check if the user owns the stock
    // In a real app, this would check the user's portfolio
    return true;
  };

  const handleTrade = () => {
    if (!stock || !user) return;

    if (!canTrade()) {
      setError(
        tradeType === "buy"
          ? "Insufficient funds for this trade"
          : "You do not own enough shares to sell"
      );
      return;
    }

    const totalCost = getTotalCost();
    const newBalance =
      tradeType === "buy"
        ? user.demoBalance - totalCost
        : user.demoBalance + totalCost;

    updateDemoBalance(newBalance);

    const trade = {
      id: `trade-${Date.now()}`,
      symbol,
      type: tradeType,
      quantity,
      price: orderType === "market" ? stock.price : limitPrice,
      orderType,
      total: totalCost,
      timestamp: new Date().toISOString(),
    };

    onTrade(trade);

    // Reset form
    setQuantity(1);
    setError(null);
  };

  if (!stock) {
    return (
      <div className="card animate-pulse-slow">
        <div className="h-6 w-36 bg-white/10 rounded mb-4"></div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-white/5 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-xl font-medium mb-4">Trade {symbol}</h2>
      input
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-white/70">Current Price</span>
          <span className="text-lg font-medium">${stock.price.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white/70">Daily Change</span>
          <span
            className={`flex items-center ${
              stock.change >= 0 ? "text-success" : "text-error"
            }`}
          >
            {stock.change >= 0 ? (
              <ArrowUp className="h-3 w-3 mr-1" />
            ) : (
              <ArrowDown className="h-3 w-3 mr-1" />
            )}
            {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
          </span>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <div className="flex bg-white/5 rounded-lg p-1 mb-2">
            <button
              className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                tradeType === "buy"
                  ? "bg-success text-white"
                  : "hover:bg-white/5"
              }`}
              onClick={() => setTradeType("buy")}
            >
              Buy
            </button>
            <button
              className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                tradeType === "sell"
                  ? "bg-error text-white"
                  : "hover:bg-white/5"
              }`}
              onClick={() => setTradeType("sell")}
            >
              Sell
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-1">Order Type</label>
          <div className="flex bg-white/5 rounded-lg p-1">
            <button
              className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                orderType === "market"
                  ? "bg-primary text-white"
                  : "hover:bg-white/5"
              }`}
              onClick={() => setOrderType("market")}
            >
              Market
            </button>
            <button
              className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                orderType === "limit"
                  ? "bg-primary text-white"
                  : "hover:bg-white/5"
              }`}
              onClick={() => setOrderType("limit")}
            >
              Limit
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="quantity"
            className="block text-sm text-white/70 mb-1"
          >
            Quantity
          </label>
          <input
            id="quantity"
            type="number"
            min="1"
            value={quantity}
            onChange={handleQuantityChange}
            className="input w-full"
          />
        </div>

        {orderType === "limit" && (
          <div>
            <label
              htmlFor="limitPrice"
              className="block text-sm text-white/70 mb-1"
            >
              Limit Price ($)
            </label>
            <input
              id="limitPrice"
              type="number"
              min="0.01"
              step="0.01"
              value={limitPrice}
              onChange={handleLimitPriceChange}
              className="input w-full"
            />
          </div>
        )}

        <div className="bg-white/5 p-3 rounded-lg">
          <div className="flex justify-between mb-2">
            <span className="text-white/70">Total Value</span>
            <span className="font-medium">${getTotalCost().toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">Available Balance</span>
            <span className="font-medium">
              ${user?.demoBalance.toFixed(2) || "0.00"}
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-error/10 border border-error/20 text-error p-2 rounded-md flex items-start gap-2">
            <Info className="h-4 w-4 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          className={`btn w-full ${
            tradeType === "buy" ? "btn-success" : "btn-error"
          }`}
          onClick={handleTrade}
          disabled={!canTrade()}
        >
          {tradeType === "buy" ? "Buy" : "Sell"} {quantity} Shares for $
          {getTotalCost().toFixed(2)}
        </button>
      </div>
    </div>
  );
};

export default TradeForm;
