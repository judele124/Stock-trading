import React from "react";
import { ExternalLink } from "lucide-react";
import { useNews, NewsArticle } from "../../contexts/NewsContext";
import { Link } from "react-router-dom";

const NewsFeed: React.FC = () => {
  const { trending, articles } = useNews();

  // const formatDate = (dateString: string) => {
  //   const date = new Date(dateString);
  //   return new Intl.DateTimeFormat("en-US", {
  //     month: "short",
  //     day: "numeric",
  //     hour: "numeric",
  //     minute: "numeric",
  //     hour12: true,
  //   }).format(date);
  // };

  const getSentimentClass = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-success/20 text-success";
      case "negative":
        return "bg-error/20 text-error";
      default:
        return "bg-white/10 text-white/70";
    }
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium">Latest News</h2>
        <Link to="/news" className="text-sm text-primary hover:underline">
          View All
        </Link>
      </div>

      {trending.length > 0 && (
        <div className="mb-6">
          <div className="relative h-48 md:h-56 rounded-lg overflow-hidden mb-3 group">
            <img
              src={trending[0].imageUrl}
              alt={trending[0].title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-4">
              {/* <span
                className={`px-2 py-0.5 text-xs rounded-full inline-block mb-2 ${getSentimentClass(
                  trending[0].sentiment!
                )}`}
              >
                {trending[0].sentiment!.charAt(0).toUpperCase() +
                  trending[0].sentiment!.slice(1)}
              </span> */}
              <h3 className="font-medium text-lg">{trending[0].title}</h3>
              <div className="flex justify-between items-center mt-2">
                {/* <span className="text-xs text-white/70">
                  {trending[0].source} • {formatDate(trending[0].publishedAt)}
                </span> */}
                <a
                  href={trending[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {articles.length > 0 &&
          articles.slice(0, 4).map((article) => (
            <div key={article.id} className="flex gap-3 group">
              <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex-1">
                <span
                  className={`px-2 py-0.5 text-xs rounded-full inline-block mb-1 ${getSentimentClass(
                    article.sentiment!
                  )}`}
                >
                  {article.category}
                </span>
                <h3 className="font-medium leading-tight mb-1 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                  {article.title}
                </h3>
                <div className="flex justify-between items-center">
                  {/* <span className="text-xs text-white/70">
                    {article.source} • {formatDate(article.publishedAt)}
                  </span> */}
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default NewsFeed;
