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
// import { Line } from "react-chartjs-2";
// import {
//   useStock,
//   HistoricalData,
//   RESOLUTIONS,
//   Resolutions,
// } from "../../../contexts/StockContext";
// import { getFromToDetailed } from "../../../utils/getFromToDetailed";
// import { formatUnixTimestampSeconds } from "../../../utils/formatUnixTimestamp";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
//   Filler
// );

// interface StockChartProps {
//   symbol: string;
// }

// const StockChart: React.FC<StockChartProps> = ({ symbol }) => {
//   const [selectedRange, setSelectedRange] = useState<Resolutions>("D");
//   const [chartData, setChartData] = useState<HistoricalData[] | null>(null);
//   const { getHistoricalData, loading } = useStock();

//   console.log("chartData", chartData);

//   useEffect(() => {
//     console.log("selectedRange", selectedRange, symbol);

//     const fetchData = async () => {
//       const { from, to } = getFromToDetailed(selectedRange);
//       const data = await getHistoricalData(symbol, selectedRange, from, to);
//       console.log("data kkkk", data);

//       setChartData(data);
//     };

//     fetchData();
//   }, [symbol, selectedRange]);

//   if (loading || !chartData) {
//     return (
//       <div className="card h-72 flex items-center justify-center">
//         <div className="animate-pulse-slow">
//           <div className="h-6 w-36 bg-white/10 rounded"></div>
//         </div>
//       </div>
//     );
//   }

//   const priceChange =
//     chartData.length >= 2
//       ? chartData[chartData.length - 1].close - chartData[0].close
//       : 0;

//   const percentChange =
//     chartData.length >= 2 ? (priceChange / chartData[0].close) * 100 : 0;

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         display: false,
//       },
//       tooltip: {
//         mode: "index" as const,
//         intersect: false,
//         backgroundColor: "rgba(24, 28, 33, 0.9)",
//         titleColor: "rgba(255, 255, 255, 0.9)",
//         bodyColor: "rgba(255, 255, 255, 0.7)",
//         borderColor: "rgba(255, 255, 255, 0.1)",
//         borderWidth: 1,
//         padding: 10,
//         displayColors: false,
//         callbacks: {
//           title: (items: any) => {
//             return items[0].label;
//           },
//           label: (context: any) => {
//             return `$${context.parsed.y.toFixed(2)}`;
//           },
//         },
//       },
//     },
//     scales: {
//       x: {
//         display: true,
//         grid: {
//           display: false,
//           drawBorder: false,
//         },
//         ticks: {
//           color: "rgba(255, 255, 255, 0.5)",
//           maxRotation: 0,
//           minRotation: 0,
//           maxTicksLimit: 8,
//         },
//       },
//       y: {
//         display: true,
//         position: "right" as const,
//         grid: {
//           color: "rgba(255, 255, 255, 0.05)",
//           drawBorder: false,
//         },
//         ticks: {
//           color: "rgba(255, 255, 255, 0.5)",
//           callback: (value: number) => {
//             return `$${value.toFixed(2)}`;
//           },
//         },
//       },
//     },
//     interaction: {
//       mode: "index" as const,
//       intersect: false,
//     },
//     elements: {
//       point: {
//         radius: 0,
//         hoverRadius: 4,
//       },
//       line: {
//         tension: 0.4,
//       },
//     },
//   };

//   const lineColor =
//     priceChange >= 0 ? "rgba(0, 200, 83, 1)" : "rgba(255, 23, 68, 1)";
//   const areaColor =
//     priceChange >= 0 ? "rgba(0, 200, 83, 0.1)" : "rgba(255, 23, 68, 0.1)";

//   const data = {
//     labels: chartData.map((d) => formatUnixTimestampSeconds(d.timestamp)),
//     datasets: [
//       {
//         label: Symbol,
//         data: chartData.map((d) => d.close),
//         borderColor: lineColor,
//         backgroundColor: areaColor,
//         fill: true,
//         pointBackgroundColor: "black",
//       },
//     ],
//   };

//   return (
//     <div className="card">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
//         <div>
//           <h2 className="text-xl font-medium">{symbol} Price Chart</h2>
//           <div className="flex items-center gap-2 mt-1">
//             <span
//               className={`text-lg font-medium ${
//                 priceChange >= 0 ? "text-success" : "text-error"
//               }`}
//             >
//               $
//               {chartData.length > 0
//                 ? chartData[chartData.length - 1].close.toFixed(2)
//                 : "0.00"}
//             </span>
//             <span
//               className={`text-sm ${
//                 priceChange >= 0 ? "text-success" : "text-error"
//               }`}
//             >
//               {priceChange >= 0 ? "+" : ""}
//               {priceChange.toFixed(2)} ({percentChange.toFixed(2)}%)
//             </span>
//           </div>
//         </div>

//         <div className="flex flex-row w-full sm:w-fit overflow-x-auto gap-1 bg-white/5 rounded-lg p-1 shadow-inner shadow-black sm:shadow-none scrollBarNone">
//           {RESOLUTIONS.map((range) => (
//             <button
//               key={range}
//               className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
//                 selectedRange === range
//                   ? "bg-primary text-white"
//                   : "hover:bg-white/5"
//               }`}
//               onClick={() => setSelectedRange(range)}
//             >
//               {range.length < 2
//                 ? range
//                 : range.length <= 4
//                 ? range.slice(0, 2)
//                 : range.slice(0, 3)}
//             </button>
//           ))}
//         </div>
//       </div>

//       <div className="h-72 chart-container">
//         <Line options={chartOptions as any} data={data as any} />
//       </div>
//     </div>
//   );
// };

// export default StockChart;
