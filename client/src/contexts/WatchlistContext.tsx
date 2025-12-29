import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser } from './UserContext';
import { StockData, useStock } from './StockContext';

interface WatchlistItem {
  symbol: string;
  addedAt: string;
  alerts: PriceAlert[];
}

interface PriceAlert {
  id: string;
  symbol: string;
  condition: 'above' | 'below';
  price: number;
  triggered: boolean;
  createdAt: string;
}

interface WatchlistContextType {
  watchlist: WatchlistItem[];
  watchlistData: StockData[];
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
  addAlert: (symbol: string, condition: 'above' | 'below', price: number) => void;
  removeAlert: (alertId: string) => void;
  loading: boolean;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export const WatchlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useUser();
  const { getStockData } = useStock();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watchlistData, setWatchlistData] = useState<StockData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Load watchlist from localStorage
  useEffect(() => {
    if (user) {
      const savedWatchlist = localStorage.getItem(`watchlist-${user.id}`);
      if (savedWatchlist) {
        setWatchlist(JSON.parse(savedWatchlist));
      }
    }
  }, [user]);

  // Update watchlist data whenever watchlist changes
  useEffect(() => {
    const fetchWatchlistData = async () => {
      if (watchlist.length === 0) {
        setWatchlistData([]);
        return;
      }

      setLoading(true);
      try {
        const promises = watchlist.map(item => getStockData(item.symbol));
        const results = await Promise.all(promises);
        setWatchlistData(results.filter(Boolean) as StockData[]);
      } catch (error) {
        console.error('Error fetching watchlist data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlistData();
  }, [watchlist, getStockData]);

  const addToWatchlist = (symbol: string) => {
    if (!user) return;
    
    const newItem: WatchlistItem = {
      symbol,
      addedAt: new Date().toISOString(),
      alerts: []
    };
    
    const updatedWatchlist = [...watchlist, newItem];
    setWatchlist(updatedWatchlist);
    localStorage.setItem(`watchlist-${user.id}`, JSON.stringify(updatedWatchlist));
  };

  const removeFromWatchlist = (symbol: string) => {
    if (!user) return;
    
    const updatedWatchlist = watchlist.filter(item => item.symbol !== symbol);
    setWatchlist(updatedWatchlist);
    localStorage.setItem(`watchlist-${user.id}`, JSON.stringify(updatedWatchlist));
  };

  const isInWatchlist = (symbol: string) => {
    return watchlist.some(item => item.symbol === symbol);
  };

  const addAlert = (symbol: string, condition: 'above' | 'below', price: number) => {
    if (!user) return;
    
    const newAlert: PriceAlert = {
      id: `alert-${Date.now()}`,
      symbol,
      condition,
      price,
      triggered: false,
      createdAt: new Date().toISOString()
    };
    
    const updatedWatchlist = watchlist.map(item => {
      if (item.symbol === symbol) {
        return {
          ...item,
          alerts: [...item.alerts, newAlert]
        };
      }
      return item;
    });
    
    setWatchlist(updatedWatchlist);
    localStorage.setItem(`watchlist-${user.id}`, JSON.stringify(updatedWatchlist));
  };

  const removeAlert = (alertId: string) => {
    if (!user) return;
    
    const updatedWatchlist = watchlist.map(item => {
      return {
        ...item,
        alerts: item.alerts.filter(alert => alert.id !== alertId)
      };
    });
    
    setWatchlist(updatedWatchlist);
    localStorage.setItem(`watchlist-${user.id}`, JSON.stringify(updatedWatchlist));
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        watchlistData,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        addAlert,
        removeAlert,
        loading
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = (): WatchlistContextType => {
  const context = useContext(WatchlistContext);
  if (context === undefined) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};