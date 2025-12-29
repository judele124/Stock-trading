// // components/StockChart/ChartDisplay.tsx
// import React from "react";
// import { Line, Chart } from "react-chartjs-2";
// import { HistoricalData } from "../../../contexts/StockContext";
// import { useChartConfig } from "./hooks/useChartConfig";

// interface ChartDisplayProps {
//   chartData: HistoricalData[];
//   symbol: string;
//   chartType: "line" | "candlestick";
// }

// const ChartDisplay: React.FC<ChartDisplayProps> = ({
//   chartData,
//   symbol,
//   chartType,
// }) => {
//   const { chartOptions, candlestickOptions, lineData, candlestickData } =
//     useChartConfig(chartData, symbol);

//   return (
//     <div className="h-72 chart-container">
//       {chartType === "line" ? (
//         <Line options={chartOptions as any} data={lineData as any} />
//       ) : (
//         <Chart
//           type="candlestick"
//           options={candlestickOptions as any}
//           data={candlestickData as any}
//         />
//       )}
//     </div>
//   );
// };

// export default ChartDisplay;
