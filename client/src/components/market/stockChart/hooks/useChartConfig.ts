// // hooks/useChartConfig.ts
// import { useMemo } from "react";
// import { HistoricalData } from "../../../../contexts/StockContext";
// import { formatUnixTimestampSeconds } from "../../../../utils/formatUnixTimestamp";

// export const useChartConfig = (chartData: HistoricalData[], symbol: string) => {
//   const priceChange = useMemo(() => {
//     return chartData.length >= 2
//       ? chartData[chartData.length - 1].close - chartData[0].close
//       : 0;
//   }, [chartData]);

//   const lineColor = useMemo(() => {
//     return priceChange >= 0 ? "rgba(0, 200, 83, 1)" : "rgba(255, 23, 68, 1)";
//   }, [priceChange]);

//   const areaColor = useMemo(() => {
//     return priceChange >= 0
//       ? "rgba(0, 200, 83, 0.1)"
//       : "rgba(255, 23, 68, 0.1)";
//   }, [priceChange]);

//   const chartOptions = useMemo(
//     () => ({
//       responsive: true,
//       maintainAspectRatio: false,
//       plugins: {
//         legend: {
//           display: false,
//         },
//         tooltip: {
//           mode: "index" as const,
//           intersect: false,
//           backgroundColor: "rgba(24, 28, 33, 0.9)",
//           titleColor: "rgba(255, 255, 255, 0.9)",
//           bodyColor: "rgba(255, 255, 255, 0.7)",
//           borderColor: "rgba(255, 255, 255, 0.1)",
//           borderWidth: 1,
//           width: 1,
//           padding: 10,
//           displayColors: false,
//           callbacks: {
//             title: (items: any) => {
//               return items[0].label;
//             },
//             label: (context: any) => {
//               return `$${context.parsed.y.toFixed(2)}`;
//             },
//           },
//         },
//       },
//       scales: {
//         x: {
//           display: true,
//           grid: {
//             display: false,
//             drawBorder: false,
//           },
//           ticks: {
//             color: "rgba(255, 255, 255, 0.5)",
//             maxRotation: 0,
//             minRotation: 0,
//             maxTicksLimit: 8,
//           },
//         },
//         y: {
//           display: true,
//           position: "right" as const,
//           grid: {
//             color: "rgba(255, 255, 255, 0.05)",
//             drawBorder: false,
//           },
//           ticks: {
//             color: "rgba(255, 255, 255, 0.5)",
//             callback: (value: number) => {
//               return `$${value.toFixed(2)}`;
//             },
//           },
//         },
//       },
//       interaction: {
//         mode: "index" as const,
//         intersect: false,
//       },
//       elements: {
//         point: {
//           radius: 0,
//           hoverRadius: 4,
//         },
//         line: {
//           tension: 0.4,
//         },
//       },
//     }),
//     []
//   );

//   const candlestickOptions = useMemo(
//     () => ({
//       ...chartOptions,
//       plugins: {
//         ...chartOptions.plugins,
//         tooltip: {
//           ...chartOptions.plugins.tooltip,
//           callbacks: {
//             title: (items: any) => {
//               return items[0].label;
//             },
//             label: (context: any) => {
//               const point = context.parsed;
//               return [
//                 `Open: $${point.o?.toFixed(2) || "N/A"}`,
//                 `High: $${point.h?.toFixed(2) || "N/A"}`,
//                 `Low: $${point.l?.toFixed(2) || "N/A"}`,
//                 `Close: $${point.c?.toFixed(2) || "N/A"}`,
//               ];
//             },
//           },
//         },
//       },
//     }),
//     [chartOptions]
//   );

//   const lineData = useMemo(
//     () => ({
//       labels: chartData.map((d) => formatUnixTimestampSeconds(d.timestamp)),
//       datasets: [
//         {
//           label: symbol,
//           data: chartData.map((d) => d.close),
//           borderColor: lineColor,
//           backgroundColor: areaColor,
//           fill: true,
//           pointBackgroundColor: "black",
//         },
//       ],
//     }),
//     [chartData, symbol, lineColor, areaColor]
//   );

//   const candlestickData = useMemo(
//     () => ({
//       labels: chartData.map((d) => formatUnixTimestampSeconds(d.timestamp)),
//       datasets: [
//         {
//           label: symbol,
//           data: chartData.map((d) => ({
//             x: formatUnixTimestampSeconds(d.timestamp),
//             o: d.open,
//             h: d.high,
//             l: d.low,
//             c: d.close,
//           })),
//           borderColor: "rgba(255, 255, 255, 1)",
//           backgroundColor: (ctx: any) => {
//             const point = ctx.parsed;
//             return point.c >= point.o
//               ? "rgba(0, 200, 83, 0.8)"
//               : "rgba(255, 23, 68, 0.8)";
//           },
//         },
//       ],
//     }),
//     [chartData, symbol]
//   );

//   return {
//     chartOptions,
//     candlestickOptions,
//     lineData,
//     candlestickData,
//   };
// };
