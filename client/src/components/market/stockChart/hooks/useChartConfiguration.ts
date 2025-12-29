// hooks/useChartConfiguration.ts
import { useMemo } from "react";
import {
  ChartConfig,
  OHLCData,
  ChartType,
  PriceMetrics,
} from "../../../../types/chart.types";

export const useChartConfiguration = (
  data: OHLCData[],
  symbol: string,
  chartType: ChartType,
  metrics: PriceMetrics
) => {
  const baseOptions = useMemo(
    (): ChartConfig => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: "rgba(24, 28, 33, 0.9)",
          titleColor: "rgba(255, 255, 255, 0.9)",
          bodyColor: "rgba(255, 255, 255, 0.7)",
          borderColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
          padding: 10,
          displayColors: false,
        },
      },
      scales: {
        x: {
          type: chartType === "candlestick" ? "timeseries" : "time",
          display: true,
          time: {
            tooltipFormat: "yyyy-MM-dd HH:mm:ss",
            displayFormats: {
              minute: "HH:mm",
              hour: "HH:mm",
              day: "MMM dd",
              week: "MMM dd",
              month: "MMM yyyy",
            },
          },
          grid: { display: false, drawBorder: false },
          ticks: {
            color: "rgba(255, 255, 255, 0.5)",
            maxRotation: 0,
            maxTicksLimit: 8,
          },
        },
        y: {
          display: true,
          position: "right",
          grid: { color: "rgba(255, 255, 255, 0.05)", drawBorder: false },
          ticks: {
            color: "rgba(255, 255, 255, 0.5)",
            callback: (value: number) => `$${value.toFixed(2)}`,
          },
        },
      },
      interaction: { mode: "index", intersect: false },
      elements: {
        point: { radius: 0, hoverRadius: 4 },
        line: { tension: 0.4 },
      },
    }),
    [chartType]
  );

  const chartData = useMemo(() => {
    const lineColor = metrics.isPositive
      ? "rgba(0, 200, 83, 1)"
      : "rgba(255, 23, 68, 1)";
    const areaColor = metrics.isPositive
      ? "rgba(0, 200, 83, 0.1)"
      : "rgba(255, 23, 68, 0.1)";

    if (chartType === "line") {
      return {
        datasets: [
          {
            label: symbol,
            data: data.map((d) => ({
              x: new Date(d.timestamp * 1000),
              y: d.close,
            })),
            borderColor: lineColor,
            backgroundColor: areaColor,
            fill: true,
            pointBackgroundColor: "black",
          },
        ],
      };
    }

    return {
      datasets: [
        {
          label: symbol,
          data: data.map((d) => ({
            x: d.timestamp * 1000, // Timestamp in milliseconds
            o: d.open,
            h: d.high,
            l: d.low,
            c: d.close,
          })),
          borderColor: "rgba(255, 255, 255, 0.8)",
          borderWidth: 1,
          barThickness: "flex", // Add this for better bar sizing
          maxBarThickness: 8, // Limit max width
          color: (ctx: any) => {
            const point = ctx.raw;
            return point.c >= point.o
              ? "rgba(0, 200, 83, 0.8)" // Green for bullish
              : "rgba(255, 23, 68, 0.8)"; // Red for bearish
          },
        },
      ],
    };

    // return {
    //   datasets: [
    //     {
    //       label: symbol,
    //       data: data.map((d) => ({
    //         x: new Date(d.timestamp * 1000),
    //         o: d.open,
    //         h: d.high,
    //         l: d.low,
    //         c: d.close,
    //       })),
    //       borderColor: "rgba(255, 255, 255, 1)",
    //       backgroundColor: (ctx: any) => {
    //         const point = ctx.parsed;
    //         return point.c >= point.o
    //           ? "rgba(0, 200, 83, 0.8)"
    //           : "rgba(255, 23, 68, 0.8)";
    //       },
    //     },
    //   ],
    // };
  }, [data, symbol, chartType, metrics.isPositive]);

  const options = useMemo(() => {
    if (chartType === "candlestick") {
      return {
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          tooltip: {
            ...baseOptions.plugins.tooltip,
            callbacks: {
              title: (items: any) =>
                new Date(items[0].parsed.x).toLocaleString(),
              label: (context: any) => {
                const point = context.parsed;
                return [
                  `Open: $${point.o?.toFixed(2)}`,
                  `High: $${point.h?.toFixed(2)}`,
                  `Low: $${point.l?.toFixed(2)}`,
                  `Close: $${point.c?.toFixed(2)}`,
                ];
              },
            },
          },
        },
      };
    }

    return {
      ...baseOptions,
      plugins: {
        ...baseOptions.plugins,
        tooltip: {
          ...baseOptions.plugins.tooltip,
          callbacks: {
            title: (items: any) => new Date(items[0].parsed.x).toLocaleString(),
            label: (context: any) => `$${context.parsed.y.toFixed(2)}`,
          },
        },
      },
    };
  }, [baseOptions, chartType]);

  return { options, data: chartData };
};
