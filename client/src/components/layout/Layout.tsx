import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNav from "./MobileNav";
import { useUser } from "../../contexts/UserContext";
import { Navigate } from "react-router-dom";

const Layout: React.FC = () => {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse-slow">
          <div className="text-2xl font-medium text-white">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="h-screen bg-background flex flex-col md:flex-row">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-4 mb-20 md:p-6 md:mb-0 overflow-auto">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  );
};

export default Layout;
