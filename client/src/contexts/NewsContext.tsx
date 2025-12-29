// src/contexts/NewsContext.tsx
import axios from "axios";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

// Assuming your backend is running on port 3000
const BASE_URL = "http://localhost:3000";

// Define the NewsArticle interface as expected by the frontend
export interface NewsArticle {
  id: string;
  title: string; // Corresponds to headline from backend
  summary: string;
  source: string;
  url: string;
  imageUrl?: string; // Corresponds to image from backend
  publishedAt: string; // String format for frontend display
  category?: string; // Backend might not always provide this
  sentiment?: "positive" | "negative" | "neutral"; // Backend might not always provide this
  relatedSymbols?: string[]; // Corresponds to symbols from backend
}

interface NewsContextType {
  articles: NewsArticle[];
  trending: NewsArticle[];
  categories: string[];
  getArticlesBySymbol: (symbol: string) => Promise<NewsArticle[]>;
  searchArticles: (query: string) => Promise<NewsArticle[]>; // Requires backend implementation
  loading: boolean;
  error: string | null;
}

const NewsContext = createContext<NewsContextType | undefined>(undefined);

// Helper function to transform backend NewsArticle to frontend NewsArticle
const transformNewsArticle = (backendArticle: any): NewsArticle => {
  const date = new Date(backendArticle.publishedAt * 1000); // Convert Unix timestamp to Date object
  return {
    id: backendArticle.id,
    title: backendArticle.headline, // Map headline to title
    summary: backendArticle.summary,
    source: backendArticle.source,
    url: backendArticle.url,
    imageUrl: backendArticle.image, // Map image to imageUrl
    publishedAt: date.toLocaleString(), // Format date for display
    category: backendArticle.category, // May or may not exist
    sentiment: backendArticle.sentiment, // May or may not exist
    relatedSymbols: backendArticle.symbols || [], // Map symbols to relatedSymbols
  };
};

export const NewsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [trending, setTrending] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Static categories for the UI
  const categories = [
    "All",
    "Markets",
    "Economy",
    "Earnings",
    "Technology",
    "Regulation",
    "Corporate",
    "M&A",
  ];

  // Fetch all general news on component mount
  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get<any[]>(`${BASE_URL}/api/news/all`);
        // Transform each article from backend format to frontend format
        const transformedArticles = response.data.map(transformNewsArticle);
        setArticles(transformedArticles);
        // Basic trending logic: take the first few articles
        setTrending(transformedArticles.slice(0, 3));
      } catch (err: any) {
        console.error("Error fetching all news:", err);
        setError(err.message || "Failed to fetch general news.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  // Fetch news for a specific symbol
  const getArticlesBySymbol = async (
    symbol: string
  ): Promise<NewsArticle[]> => {
    try {
      const response = await axios.get<any[]>(
        `${BASE_URL}/api/stock/${symbol}/news`
      );
      // Transform and return
      return response.data.map(transformNewsArticle);
    } catch (err: any) {
      console.error(`Error fetching news for ${symbol}:`, err);
      return [];
    }
  };

  // Search articles (requires backend implementation for /api/news/search)
  const searchArticles = async (query: string): Promise<NewsArticle[]> => {
    console.warn("Search functionality is not yet implemented in the backend.");
    try {
      // This endpoint needs to be implemented in your backend
      const response = await axios.get<any[]>(`${BASE_URL}/api/news/search`, {
        params: { q: query },
      });
      return response.data.map(transformNewsArticle);
    } catch (err: any) {
      console.error(`Error searching news for "${query}":`, err);
      return [];
    }
  };

  return (
    <NewsContext.Provider
      value={{
        articles,
        trending,
        categories,
        getArticlesBySymbol,
        searchArticles,
        loading,
        error,
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};

export const useNews = (): NewsContextType => {
  const context = useContext(NewsContext);
  if (context === undefined) {
    throw new Error("useNews must be used within a NewsProvider");
  }
  return context;
};
