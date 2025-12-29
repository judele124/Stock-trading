// components/StockChart/LoadingChart.tsx
import React from "react";

const LoadingChart: React.FC = () => {
  return (
    <div className="card h-72 flex items-center justify-center">
      <div className="animate-pulse-slow">
        <div className="h-6 w-36 bg-white/10 rounded"></div>
      </div>
    </div>
  );
};

export default LoadingChart;
