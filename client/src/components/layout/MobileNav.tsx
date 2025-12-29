import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, LineChart, Newspaper, PieChart, Heart, TrendingUp } from 'lucide-react';

const MobileNav: React.FC = () => {
  const navItems = [
    { to: '/', icon: <Home size={20} />, label: 'Home' },
    { to: '/market', icon: <LineChart size={20} />, label: 'Market' },
    { to: '/news', icon: <Newspaper size={20} />, label: 'News' },
    { to: '/portfolio', icon: <PieChart size={20} />, label: 'Portfolio' },
    { to: '/watchlist', icon: <Heart size={20} />, label: 'Watch' },
    { to: '/demo-trading', icon: <TrendingUp size={20} />, label: 'Trade' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-white/10 z-10">
      <div className="flex justify-between px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 
              `flex flex-col items-center py-3 px-3 transition-colors duration-200 
              ${isActive ? 'text-primary' : 'text-white/70'}`
            }
            end={item.to === '/'}
          >
            {item.icon}
            <span className="text-xs mt-1">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default MobileNav;