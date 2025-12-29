// // components/StockChart/StockChart.tsx
// import React, { useState, useEffect } from "react";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
//   Filler,
// } from "chart.js";
// import {
//   CandlestickController,
//   CandlestickElement,
//   OhlcController,
//   OhlcElement,
// } from "chartjs-chart-financial";
// import {
//   useStock,
//   HistoricalData,
//   Resolutions,
// } from "../../../contexts/StockContext";
// import { getFromToDetailed } from "../../../utils/getFromToDetailed";
// import StockPriceInfo from "./StockPriceInfo";
// import ChartControls from "./ChartControls";
// import ChartDisplay from "./ChartDisplay";
// import LoadingChart from "./LoadingChart";

// // Register Chart.js components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
//   Filler,
//   CandlestickController,
//   CandlestickElement,
//   OhlcController,
//   OhlcElement
// );

// interface StockChartProps {
//   symbol: string;
// }

// const StockChart: React.FC<StockChartProps> = ({ symbol }) => {
//   const [selectedRange, setSelectedRange] = useState<Resolutions>("D");
//   const [chartData, setChartData] = useState<HistoricalData[] | null>(null);
//   const [chartType, setChartType] = useState<"line" | "candlestick">("line");
//   const { getHistoricalData, loading } = useStock();

//   useEffect(() => {
//     const fetchData = async () => {
//       const { from, to } = getFromToDetailed(selectedRange);
//       const data = await getHistoricalData(symbol, selectedRange, from, to);
//       setChartData(data);
//     };

//     fetchData();
//   }, [symbol, selectedRange, getHistoricalData]);

//   if (loading || !chartData) {
//     return <LoadingChart />;
//   }

//   return (
//     <div className="card">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
//         <StockPriceInfo symbol={symbol} chartData={chartData} />
//         <ChartControls
//           chartType={chartType}
//           selectedRange={selectedRange}
//           onChartTypeChange={setChartType}
//           onRangeChange={setSelectedRange}
//         />
//       </div>
//       <ChartDisplay
//         chartData={chartData}
//         symbol={symbol}
//         chartType={chartType}
//       />
//     </div>
//   );
// };

// export default StockChart;
