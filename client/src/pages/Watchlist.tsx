import React, { useState } from 'react';
import { Search, Trash2, Bell, BellOff, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { useWatchlist } from '../contexts/WatchlistContext';
import { Link } from 'react-router-dom';

const Watchlist: React.FC = () => {
  const { watchlist, watchlistData, removeFromWatchlist, addAlert, removeAlert } = useWatchlist();
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertSymbol, setAlertSymbol] = useState('');
  const [alertCondition, setAlertCondition] = useState<'above' | 'below'>('above');
  const [alertPrice, setAlertPrice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredWatchlist = watchlistData.filter(stock => 
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAlertModal = (symbol: string) => {
    const stock = watchlistData.find(s => s.symbol === symbol);
    if (stock) {
      setAlertSymbol(symbol);
      setAlertPrice(stock.price.toString());
      setShowAlertModal(true);
    }
  };

  const closeAlertModal = () => {
    setShowAlertModal(false);
    setAlertSymbol('');
    setAlertPrice('');
  };

  const handleAddAlert = () => {
    const price = parseFloat(alertPrice);
    if (!isNaN(price) && price > 0) {
      addAlert(alertSymbol, alertCondition, price);
      closeAlertModal();
    }
  };

  const getAlertCount = (symbol: string) => {
    const item = watchlist.find(item => item.symbol === symbol);
    return item ? item.alerts.length : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-medium">Watchlist</h1>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 h-4 w-4" />
          <input
            type="text"
            placeholder="Search in watchlist..."
            className="input w-full pl-10 py-2 text-sm"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>
      
      {watchlistData.length === 0 ? (
        <div className="card py-12">
          <div className="text-center">
            <div className="text-lg font-medium mb-2">Your watchlist is empty</div>
            <p className="text-white/70 mb-4">
              Add stocks to your watchlist to track their performance
            </p>
            <Link to="/market" className="btn-primary">
              Browse Stocks
            </Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-3 font-medium text-white/70">Symbol</th>
                  <th className="text-right p-3 font-medium text-white/70">Price</th>
                  <th className="text-right p-3 font-medium text-white/70">Change</th>
                  <th className="text-right p-3 font-medium text-white/70">Change %</th>
                  <th className="text-right p-3 font-medium text-white/70">Volume</th>
                  <th className="text-center p-3 font-medium text-white/70">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredWatchlist.map((stock) => (
                  <tr key={stock.symbol} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3">
                      <Link to={`/market?symbol=${stock.symbol}`} className="hover:text-primary">
                        <div className="font-medium">{stock.symbol}</div>
                        <div className="text-sm text-white/70">{stock.name}</div>
                      </Link>
                    </td>
                    <td className="p-3 text-right font-medium">${stock.price.toFixed(2)}</td>
                    <td className={`p-3 text-right ${stock.change >= 0 ? 'text-success' : 'text-error'}`}>
                      {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                    </td>
                    <td className={`p-3 text-right ${stock.change >= 0 ? 'text-success' : 'text-error'}`}>
                      {stock.change >= 0 
                        ? <ArrowUp className="h-3 w-3 inline mr-1" /> 
                        : <ArrowDown className="h-3 w-3 inline mr-1" />
                      }
                      {stock.changePercent.toFixed(2)}%
                    </td>
                    <td className="p-3 text-right">
                      {(stock.volume / 1000000).toFixed(1)}M
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-2">
                        <button 
                          className="p-1.5 rounded-full hover:bg-white/10 group relative"
                          onClick={() => openAlertModal(stock.symbol)}
                        >
                          {getAlertCount(stock.symbol) > 0 
                            ? <Bell className="h-4 w-4 text-primary" /> 
                            : <BellOff className="h-4 w-4" />
                          }
                          <div className="tooltip bottom-full">
                            {getAlertCount(stock.symbol) > 0 
                              ? `${getAlertCount(stock.symbol)} alerts set` 
                              : 'Set alert'
                            }
                          </div>
                        </button>
                        <Link 
                          to={`/market?symbol=${stock.symbol}`}
                          className="p-1.5 rounded-full hover:bg-white/10 group relative"
                        >
                          <Eye className="h-4 w-4" />
                          <div className="tooltip bottom-full">View details</div>
                        </Link>
                        <button 
                          className="p-1.5 rounded-full hover:bg-error/20 hover:text-error group relative"
                          onClick={() => removeFromWatchlist(stock.symbol)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <div className="tooltip bottom-full">Remove from watchlist</div>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {showAlertModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-xl shadow-lg w-full max-w-md p-6 animate-float">
            <h2 className="text-xl font-medium mb-4">Set Price Alert for {alertSymbol}</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/70 mb-1">Alert Condition</label>
                <div className="flex bg-white/5 rounded-lg p-1">
                  <button
                    className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                      alertCondition === 'above' 
                        ? 'bg-primary text-white' 
                        : 'hover:bg-white/5'
                    }`}
                    onClick={() => setAlertCondition('above')}
                  >
                    Price Above
                  </button>
                  <button
                    className={`flex-1 py-2 text-center rounded-md transition-colors duration-200 ${
                      alertCondition === 'below' 
                        ? 'bg-primary text-white' 
                        : 'hover:bg-white/5'
                    }`}
                    onClick={() => setAlertCondition('below')}
                  >
                    Price Below
                  </button>
                </div>
              </div>
              
              <div>
                <label htmlFor="alertPrice" className="block text-sm text-white/70 mb-1">
                  Alert Price ($)
                </label>
                <input
                  id="alertPrice"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  className="input w-full"
                />
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  className="btn btn-ghost flex-1"
                  onClick={closeAlertModal}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary flex-1"
                  onClick={handleAddAlert}
                >
                  Set Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Watchlist;