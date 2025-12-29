import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

interface User {
  id: string;
  username: string;
  email: string;
  isDemo: boolean;
  demoBalance: number;
}

export type Holding = {
  symbol: string;
  name: string;
  shares: number;
  avgPrice: number;
  totalCost: number;
};

const MOCK_PORTFOLIO: Holding[] = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    shares: 10,
    avgPrice: 175.23,
    totalCost: 0,
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    shares: 5,
    avgPrice: 380.45,
    totalCost: 0,
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    shares: 8,
    avgPrice: 140.76,
    totalCost: 0,
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    shares: 12,
    avgPrice: 160.32,
    totalCost: 0,
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    shares: 3,
    avgPrice: 950.78,
    totalCost: 0,
  },
];

interface UserContextType {
  user: User | null;
  holdings: Holding[] | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
  updateDemoBalance: (newBalance: number) => void;
  addHolding: (holding: Holding) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [holdings, setHoldings] = useState<Holding[] | null>(MOCK_PORTFOLIO);

  const addHolding = (holding: Holding) => {
    setHoldings((prev) => [...(prev ?? []), holding]);
  };

  const login = async (email: string, password: string) => {
    try {
      // In a real app, this would make an API call
      // For demo purposes, we'll simulate a successful login
      const demoUser: User = {
        id: "1",
        username: email.split("@")[0],
        email,
        isDemo: true,
        demoBalance: 100000,
      };
      setUser(demoUser);
      localStorage.setItem("user", JSON.stringify(demoUser));
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  const register = async (
    username: string,
    email: string,
    password: string
  ) => {
    try {
      // In a real app, this would make an API call
      // For demo purposes, we'll simulate a successful registration
      const demoUser: User = {
        id: "1",
        username,
        email,
        isDemo: true,
        demoBalance: 100000,
      };
      setUser(demoUser);
      localStorage.setItem("user", JSON.stringify(demoUser));
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const updateDemoBalance = (newBalance: number) => {
    if (user) {
      const updatedUser = { ...user, demoBalance: newBalance };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  // useEffect(() => {
  //   const savedHoldings = localStorage.getItem("holdings");
  //   if (savedHoldings) {
  //     setHoldings(JSON.parse(savedHoldings));
  //   }
  // }, []);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        holdings,
        addHolding,
        login,
        register,
        logout,
        updateDemoBalance,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
