import React from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  LineChart,
  Newspaper,
  PieChart,
  Heart,
  TrendingUp,
  HelpCircle,
  Settings,
} from "lucide-react";
import { useUser } from "../../contexts/UserContext";

const Sidebar: React.FC = () => {
  const { user } = useUser();

  const navItems = [
    { to: "/", icon: <Home size={20} />, label: "Dashboard" },
    { to: "/market", icon: <LineChart size={20} />, label: "Market" },
    { to: "/news", icon: <Newspaper size={20} />, label: "News" },
    { to: "/portfolio", icon: <PieChart size={20} />, label: "Portfolio" },
    { to: "/watchlist", icon: <Heart size={20} />, label: "Watchlist" },
    {
      to: "/demo-trading",
      icon: <TrendingUp size={20} />,
      label: "Demo Trading",
    },
  ];

  const bottomNavItems = [
    { to: "/help", icon: <HelpCircle size={20} />, label: "Help" },
    { to: "/settings", icon: <Settings size={20} />, label: "Settings" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-16 lg:w-64 bg-surface/90 backdrop-blur-sm border-r border-white/10">
      <div className="h-[62px] border-b border-white/10">
        <div className="flex h-full pl-4 items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div className="hidden lg:block text-xl font-semibold">
            FutureTrade
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 
                  ${
                    isActive ? "bg-primary/10 text-primary" : "hover:bg-white/5"
                  }`
                }
                end={item.to === "/"}
              >
                {item.icon}
                <span className="hidden lg:block">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {user?.isDemo && (
        <div className="hidden lg:block p-4 mx-3 mb-4 rounded-lg bg-primary/10 border border-primary/20">
          <div className="text-sm">Demo Balance</div>
          <div className="text-lg font-medium">
            ${user.demoBalance.toLocaleString()}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-white/10">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 
                  ${
                    isActive ? "bg-primary/10 text-primary" : "hover:bg-white/5"
                  }`
                }
              >
                {item.icon}
                <span className="hidden lg:block">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
