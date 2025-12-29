import React from "react";
import { Calendar, BarChart2, Zap } from "lucide-react";
import MarketOverview from "../components/dashboard/MarketOverview";
import NewsFeed from "../components/dashboard/NewsFeed";
import { useUser } from "../contexts/UserContext";

const Dashboard: React.FC = () => {
  const { user } = useUser();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Portfolio Value</div>
              <div className="text-2xl font-medium">
                ${user?.demoBalance.toLocaleString() || "0.00"}
              </div>
              <div className="flex items-center text-sm text-success mt-1">
                <Zap className="h-3 w-3 mr-1" />
                <span>+5.24% today</span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <BarChart2 className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-secondary/20 to-secondary/5 border border-secondary/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Watchlist</div>
              <div className="text-2xl font-medium">8 Symbols</div>
              <div className="text-sm text-white/70 mt-1">
                Last updated: Today
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-secondary" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/10">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-white/70 mb-1">Market Status</div>
              <div className="text-2xl font-medium">Open</div>
              <div className="text-sm text-white/70 mt-1">Closes in 3h 24m</div>
            </div>
            <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
              <Zap className="h-5 w-5 text-accent" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MarketOverview />
        <NewsFeed />
      </div>
    </div>
  );
};

export default Dashboard;
