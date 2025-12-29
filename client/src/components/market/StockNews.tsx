import React from "react";
import { Calendar, ExternalLink } from "lucide-react";
import { useNews } from "../../contexts/NewsContext";

interface StockNewsProps {
  symbol: string;
}

const StockNews: React.FC<StockNewsProps> = ({ symbol }) => {
  const { articles } = useNews();

  const formatDate = (dateString: string) => {
    console.log(dateString);
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  if (articles.length === 0) {
    return (
      <div className="card">
        <h2 className="text-xl font-medium mb-4">Latest News for {symbol}</h2>
        <div className="text-center py-8 text-white/70">
          <p>No news articles found for {symbol}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-xl font-medium mb-4">Latest News for {symbol}</h2>

      <div className="space-y-4">
        {articles.length > 0 &&
          articles.map((article) => (
            <div
              key={article.id}
              className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
            >
              <h3 className="font-medium mb-2">{article.title}</h3>
              <p className="text-sm text-white/70 mb-3">{article.summary}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-white/50">
                  <Calendar className="h-3 w-3" />
                  <span>{article.publishedAt}</span>
                  <span>•</span>
                  <span>{article.source}</span>
                </div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 text-sm"
                >
                  Read more
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default StockNews;
