import React, { useState } from "react";
import { Bell, Calendar, User } from "lucide-react";
import { useUser } from "../../contexts/UserContext";
import { useLocation, useNavigate } from "react-router-dom";
import { fullRouteNames } from "../../routes";

const Header: React.FC = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const loction = useLocation();

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };
  return (
    <header className="bg-surface/90 backdrop-blur-sm border-b h-[62px] border-white/10 py-3 px-4 md:px-6 sticky top-0 z-10">
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium flex flex-row justify-between md:w-[60%]">
          <p className="text-sm font-thin md:text-lg md:font-medium">
            {fullRouteNames[loction.pathname]}
          </p>
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Calendar className="h-4 w-4" />
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="btn-ghost rounded-full relative group">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-primary"></span>
            <div className="tooltip right-0 -bottom-10 w-40 text-center">
              Notifications
            </div>
          </button>

          <div className="relative">
            <button
              className="flex items-center gap-2 group"
              onClick={toggleDropdown}
            >
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden md:block text-sm font-medium">
                {user?.username}
              </div>
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-surface border border-white/10 rounded-lg shadow-lg z-50">
                <div className="p-3 border-b border-white/10">
                  <div className="font-medium">{user?.username}</div>
                  <div className="text-sm text-white/70">{user?.email}</div>
                </div>
                <div className="p-2">
                  <button
                    className="w-full text-left px-3 py-2 text-sm hover:bg-white/5 rounded-md transition-colors duration-200"
                    onClick={() => navigate("/profile")}
                  >
                    Profile
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 text-sm hover:bg-white/5 rounded-md transition-colors duration-200"
                    onClick={() => navigate("/settings")}
                  >
                    Settings
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 text-sm hover:bg-white/5 rounded-md text-error transition-colors duration-200"
                    onClick={logout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
