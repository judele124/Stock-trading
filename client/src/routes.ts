import { lazy, ComponentType } from "react";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Market = lazy(() => import("./pages/Market"));
const News = lazy(() => import("./pages/News"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Watchlist = lazy(() => import("./pages/Watchlist"));
const DemoTrading = lazy(() => import("./pages/DemoTrading"));
export type IRoutesModel<T = any> = {
  to: string;
  text: string;
  activeNames: string[];
  Component: ComponentType<T>;
};

export const routes: IRoutesModel[] = [
  {
    to: "/",
    text: "Dashboard",
    activeNames: ["/"],
    Component: Dashboard,
  },
  {
    to: "/market",
    text: "market",
    activeNames: ["/market"],
    Component: Market,
  },
  {
    to: "/news",
    text: "news",
    activeNames: ["/news"],
    Component: News,
  },
  {
    to: "/portfolio",
    text: "portfolio",
    activeNames: ["/portfolio"],
    Component: Portfolio,
  },
  {
    to: "/watchlist",
    text: "watchlist",
    activeNames: ["/watchlist"],
    Component: Watchlist,
  },
  {
    to: "/demo-trading",
    text: "demo-trading",
    activeNames: ["/demo-trading"],
    Component: DemoTrading,
  },
];

export const fullRouteNames: Record<string, string> = {
  "/": "Dashboard",
  "/market": "Market Overview",
  "/news": "News",
  "/portfolio": "Portfolio",
  "/watchlist": "Watchlist",
  "/demo-trading": "Demo Trading",
};
