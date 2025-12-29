import React, { useEffect, useState, useMemo } from "react";
import {
  LineChart,
  BarChart2,
  PieChart,
  ArrowUp,
  ArrowDown,
  Plus,
} from "lucide-react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
} from "chart.js";
import { Pie, Line, Bar } from "react-chartjs-2";
import { Holding, useUser } from "../contexts/UserContext";
import { useStock } from "../contexts/StockContext";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title
);

type PortfolioItem = Holding & {
  currentPrice: number;
  value: number;
};

interface PortfolioCalculation {
  totalValue: number;
  totalCost: number;
  totalGain: number;
  percentGain: number;
}

interface Transaction {
  id: string;
  date: string;
  symbol: string;
  type: "buy" | "sell";
  shares: number;
  price: number;
  total: number;
}

const calculatePortfolioData = (
  portfolio: PortfolioItem[]
): PortfolioCalculation => {
  if (!portfolio || portfolio.length === 0) {
    return {
      totalValue: 0,
      totalCost: 0,
      totalGain: 0,
      percentGain: 0,
    };
  }
  const totalValue = portfolio.reduce((sum, s) => sum + s.value, 0);
  const totalCost = portfolio.reduce(
    (sum, s) => sum + s.avgPrice * s.shares,
    0
  );
  const totalGain = totalValue - totalCost;
  const percentGain = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  return { totalValue, totalCost, totalGain, percentGain };
};

const Portfolio: React.FC = () => {
  const { user, holdings } = useUser();
  const { stocks, loading: stocksLoading, error: stocksError } = useStock();
  const [activeTab, setActiveTab] = useState<
    "holdings" | "performance" | "transactions"
  >("holdings");
  const [transactionFilter, setTransactionFilter] = useState<
    "all" | "buy" | "sell"
  >("all");

  const [portfolioData, setPortfolioData] = useState<PortfolioItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Calculate portfolio data from holdings and current stock prices
  useEffect(() => {
    if (holdings && holdings.length > 0) {
      const updatedPortfolio = holdings.map((h) => {
        const stockData = stocks.find((s) => s.symbol === h.symbol);
        const currentPrice = stockData?.price || h.avgPrice;
        return {
          ...h,
          currentPrice,
          value: currentPrice * h.shares,
        };
      });
      setPortfolioData(updatedPortfolio);
    } else {
      setPortfolioData([]);
    }
  }, [stocks, holdings]);

  // Mock transactions - in a real app, this would come from your backend/context
  useEffect(() => {
    // Generate mock transactions based on current holdings
    if (holdings && holdings.length > 0) {
      const mockTransactions: Transaction[] = holdings.flatMap(
        (holding, idx) => [
          {
            id: `${holding.symbol}-1`,
            date: new Date(2025, 9, 15 + idx).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            symbol: holding.symbol,
            type: "buy" as const,
            shares: Math.floor(holding.shares / 2),
            price: holding.avgPrice * 0.95,
            total: Math.floor(holding.shares / 2) * holding.avgPrice * 0.95,
          },
          {
            id: `${holding.symbol}-2`,
            date: new Date(2025, 10, 5 + idx).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            symbol: holding.symbol,
            type: "buy" as const,
            shares: Math.ceil(holding.shares / 2),
            price: holding.avgPrice * 1.05,
            total: Math.ceil(holding.shares / 2) * holding.avgPrice * 1.05,
          },
        ]
      );
      setTransactions(
        mockTransactions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      );
    }
  }, [holdings]);

  // Memoized calculations
  const { totalValue, totalCost, totalGain, percentGain } = useMemo(
    () => calculatePortfolioData(portfolioData),
    [portfolioData]
  );

  // Calculate today's change (mock calculation - in real app, track daily changes)
  const todaysChange = useMemo(() => {
    const change = totalValue * 0.0112; // Mock 1.12% gain
    return {
      value: change,
      percent: 1.12,
    };
  }, [totalValue]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    if (transactionFilter === "all") return transactions;
    return transactions.filter((t) => t.type === transactionFilter);
  }, [transactions, transactionFilter]);

  // Prepare chart data
  const pieData = useMemo(
    () => ({
      labels: portfolioData?.map((stock) => stock.symbol),
      datasets: [
        {
          data: portfolioData?.map((stock) => stock.value),
          backgroundColor: [
            "rgba(98, 0, 238, 0.8)",
            "rgba(3, 218, 198, 0.8)",
            "rgba(255, 64, 129, 0.8)",
            "rgba(0, 200, 83, 0.8)",
            "rgba(255, 171, 0, 0.8)",
            "rgba(33, 150, 243, 0.8)",
            "rgba(255, 152, 0, 0.8)",
          ],
          borderColor: [
            "rgba(98, 0, 238, 1)",
            "rgba(3, 218, 198, 1)",
            "rgba(255, 64, 129, 1)",
            "rgba(0, 200, 83, 1)",
            "rgba(255, 171, 0, 1)",
            "rgba(33, 150, 243, 1)",
            "rgba(255, 152, 0, 1)",
          ],
          borderWidth: 1,
        },
      ],
    }),
    [portfolioData]
  );

  // Generate historical data for line chart
  const lineData = useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Generate realistic historical data based on current value
    const currentMonth = new Date().getMonth();
    const monthlyValues = months.map((_, idx) => {
      if (idx > currentMonth) return null;
      if (idx === currentMonth) return totalValue;

      // Simulate growth with some variance
      const monthsAgo = currentMonth - idx;
      const growthFactor = Math.pow(0.97, monthsAgo); // ~3% decline per month back
      const variance = (Math.random() - 0.5) * 0.1; // ±5% random variance
      return totalValue * growthFactor * (1 + variance);
    });

    return {
      labels: months.slice(0, currentMonth + 1),
      datasets: [
        {
          label: "Portfolio Value",
          data: monthlyValues.filter((v) => v !== null),
          borderColor: "rgba(98, 0, 238, 1)",
          backgroundColor: "rgba(98, 0, 238, 0.1)",
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [totalValue]);

  const barData = useMemo(
    () => ({
      labels: portfolioData?.map((stock) => stock.symbol),
      datasets: [
        {
          label: "Gain/Loss ($)",
          data: portfolioData?.map(
            (stock) => (stock.currentPrice - stock.avgPrice) * stock.shares
          ),
          backgroundColor: portfolioData?.map((stock) =>
            stock.currentPrice >= stock.avgPrice
              ? "rgba(0, 200, 83, 0.8)"
              : "rgba(255, 23, 68, 0.8)"
          ),
        },
      ],
    }),
    [portfolioData]
  );

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "rgba(255, 255, 255, 0.7)",
        },
      },
      tooltip: {
        backgroundColor: "rgba(24, 28, 33, 0.9)",
        titleColor: "rgba(255, 255, 255, 0.9)",
        bodyColor: "rgba(255, 255, 255, 0.7)",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "rgba(255, 255, 255, 0.5)",
        },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "rgba(255, 255, 255, 0.5)",
        },
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "rgba(255, 255, 255, 0.7)",
        },
      },
      tooltip: {
        backgroundColor: "rgba(24, 28, 33, 0.9)",
        titleColor: "rgba(255, 255, 255, 0.9)",
        bodyColor: "rgba(255, 255, 255, 0.7)",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
      },
    },
  };

  // Loading state
  if (stocksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white/70">Loading portfolio data...</div>
      </div>
    );
  }

  // Error state
  if (stocksError) {
    return (
      <div className="card bg-error/10 border border-error/20">
        <div className="text-error">
          Error loading stock data: {stocksError}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Total Value</div>
              <div className="text-2xl font-medium">
                $
                {totalValue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="flex items-center text-sm mt-1">
                <span
                  className={percentGain >= 0 ? "text-success" : "text-error"}
                >
                  {percentGain >= 0 ? (
                    <ArrowUp className="h-3 w-3 inline mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 inline mr-1" />
                  )}
                  {Math.abs(percentGain).toFixed(2)}% all time
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <PieChart className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-secondary/20 to-secondary/5 border border-secondary/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Today's Change</div>
              <div className="text-2xl font-medium">
                {todaysChange.value >= 0 ? "+" : ""}$
                {todaysChange.value.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div
                className={`flex items-center text-sm mt-1 ${
                  todaysChange.percent >= 0 ? "text-success" : "text-error"
                }`}
              >
                {todaysChange.percent >= 0 ? (
                  <ArrowUp className="h-3 w-3 mr-1" />
                ) : (
                  <ArrowDown className="h-3 w-3 mr-1" />
                )}
                <span>
                  {todaysChange.percent >= 0 ? "+" : ""}
                  {todaysChange.percent.toFixed(2)}% today
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center">
              <LineChart className="h-5 w-5 text-secondary" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Total Gain/Loss</div>
              <div
                className={`text-2xl font-medium ${
                  totalGain >= 0 ? "text-success" : "text-error"
                }`}
              >
                {totalGain >= 0 ? "+" : "-"}$
                {Math.abs(totalGain).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="flex items-center text-sm mt-1">
                <span
                  className={percentGain >= 0 ? "text-success" : "text-error"}
                >
                  {percentGain >= 0 ? "+" : ""}
                  {percentGain.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
              <BarChart2 className="h-5 w-5 text-accent" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex border-b border-white/10">
        <button
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "holdings"
              ? "text-primary border-b-2 border-primary"
              : "text-white/70 hover:text-white"
          }`}
          onClick={() => setActiveTab("holdings")}
        >
          Holdings
        </button>
        <button
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "performance"
              ? "text-primary border-b-2 border-primary"
              : "text-white/70 hover:text-white"
          }`}
          onClick={() => setActiveTab("performance")}
        >
          Performance
        </button>
        <button
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "transactions"
              ? "text-primary border-b-2 border-primary"
              : "text-white/70 hover:text-white"
          }`}
          onClick={() => setActiveTab("transactions")}
        >
          Transactions
        </button>
      </div>

      {activeTab === "holdings" && (
        <>
          {portfolioData.length > 0 ? (
            <div className="space-y-6">
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-medium">Your Holdings</h2>
                  <button className="btn-primary flex items-center gap-1">
                    <Plus className="h-4 w-4" />
                    <span>Add Stock</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left p-3 font-medium text-white/70">
                          Symbol
                        </th>
                        <th className="text-left p-3 font-medium text-white/70">
                          Shares
                        </th>
                        <th className="text-right p-3 font-medium text-white/70">
                          Avg. Cost
                        </th>
                        <th className="text-right p-3 font-medium text-white/70">
                          Current Price
                        </th>
                        <th className="text-right p-3 font-medium text-white/70">
                          Value
                        </th>
                        <th className="text-right p-3 font-medium text-white/70">
                          Return
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {portfolioData.map((stock) => {
                        const gainLoss =
                          (stock.currentPrice - stock.avgPrice) * stock.shares;
                        const percentChange =
                          ((stock.currentPrice - stock.avgPrice) /
                            stock.avgPrice) *
                          100;

                        return (
                          <tr
                            key={stock.symbol}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="p-3">
                              <div className="font-medium">{stock.symbol}</div>
                              <div className="text-sm text-white/70">
                                {stock.name}
                              </div>
                            </td>
                            <td className="p-3">{stock.shares}</td>
                            <td className="p-3 text-right">
                              ${stock.avgPrice.toFixed(2)}
                            </td>
                            <td className="p-3 text-right">
                              ${stock.currentPrice.toFixed(2)}
                            </td>
                            <td className="p-3 text-right">
                              $
                              {stock.value.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </td>
                            <td className="p-3 text-right">
                              <div
                                className={
                                  gainLoss >= 0 ? "text-success" : "text-error"
                                }
                              >
                                {gainLoss >= 0 ? "+" : "-"}$
                                {Math.abs(gainLoss).toFixed(2)}
                              </div>
                              <div
                                className={`text-sm ${
                                  percentChange >= 0
                                    ? "text-success"
                                    : "text-error"
                                }`}
                              >
                                {percentChange >= 0 ? "+" : ""}
                                {percentChange.toFixed(2)}%
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <h2 className="text-xl font-medium mb-4">Allocation</h2>
                  <div className="h-64">
                    <Pie data={pieData} options={pieChartOptions} />
                  </div>
                </div>

                <div className="card">
                  <h2 className="text-xl font-medium mb-4">
                    Gain/Loss by Stock
                  </h2>
                  <div className="h-64">
                    <Bar data={barData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <PieChart className="h-16 w-16 text-white/20 mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No Holdings Yet</h3>
              <p className="text-white/70 mb-4">
                Start building your portfolio by adding stocks
              </p>
              <button className="btn-primary flex items-center gap-1 mx-auto">
                <Plus className="h-4 w-4" />
                <span>Add Your First Stock</span>
              </button>
            </div>
          )}
        </>
      )}

      {activeTab === "performance" && (
        <div className="card">
          <h2 className="text-xl font-medium mb-4">Portfolio Performance</h2>
          {portfolioData.length > 0 ? (
            <div className="h-80">
              <Line data={lineData} options={chartOptions} />
            </div>
          ) : (
            <div className="text-center py-12 text-white/70">
              <LineChart className="h-16 w-16 text-white/20 mx-auto mb-4" />
              <p>No performance data available</p>
              <p className="text-sm mt-2">Add stocks to see your performance</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "transactions" && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-medium">Recent Transactions</h2>
            <select
              className="input"
              value={transactionFilter}
              onChange={(e) =>
                setTransactionFilter(e.target.value as "all" | "buy" | "sell")
              }
            >
              <option value="all">All Types</option>
              <option value="buy">Buy</option>
              <option value="sell">Sell</option>
            </select>
          </div>

          {filteredTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-3 font-medium text-white/70">
                      Date
                    </th>
                    <th className="text-left p-3 font-medium text-white/70">
                      Symbol
                    </th>
                    <th className="text-left p-3 font-medium text-white/70">
                      Type
                    </th>
                    <th className="text-right p-3 font-medium text-white/70">
                      Shares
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
                  {filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="p-3">{transaction.date}</td>
                      <td className="p-3">{transaction.symbol}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            transaction.type === "buy"
                              ? "bg-success/20 text-success"
                              : "bg-error/20 text-error"
                          }`}
                        >
                          {transaction.type === "buy" ? "Buy" : "Sell"}
                        </span>
                      </td>
                      <td className="p-3 text-right">{transaction.shares}</td>
                      <td className="p-3 text-right">
                        ${transaction.price.toFixed(2)}
                      </td>
                      <td className="p-3 text-right">
                        $
                        {transaction.total.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-white/70">
              <BarChart2 className="h-16 w-16 text-white/20 mx-auto mb-4" />
              <p>No transactions yet</p>
              <p className="text-sm mt-2">
                Your transaction history will appear here
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Portfolio;
