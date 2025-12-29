import React, { useState } from "react";
import { Search, ExternalLink, Calendar } from "lucide-react";
import { useNews, NewsArticle } from "../contexts/NewsContext";

const News: React.FC = () => {
  const { articles, categories, searchArticles } = useNews();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NewsArticle[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    // if (query.length >= 2) {
    //   setIsSearching(true);
    //   const results = searchArticles(query);
    //   setSearchResults(results);
    // } else {
    //   setIsSearching(false);
    //   setSearchResults([]);
    // }
  };

  const filteredArticles = isSearching ? searchResults : articles;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              className={`px-3 py-1 rounded-full text-sm transition-colors duration-200 border ${
                activeCategory === category
                  ? "bg-primary border-primary text-white"
                  : "border-white/10 hover:bg-white/5"
              }`}
              onClick={() => {
                setActiveCategory(category);
                setIsSearching(false);
                setSearchQuery("");
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 h-4 w-4" />
          <input
            type="text"
            placeholder="Search news..."
            className="input w-full pl-10 py-2 text-sm"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="card py-12">
          <div className="text-center">
            <div className="text-lg font-medium mb-2">No articles found</div>
            <p className="text-white/70">
              {isSearching
                ? `No results found for "${searchQuery}"`
                : `No articles available in the ${activeCategory} category`}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article) => (
            <div key={article.id} className="card group overflow-hidden">
              <div className="h-48 -mx-4 -mt-4 mb-4 relative">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  {/* <span
                    className={`px-2 py-0.5 text-xs rounded-full inline-block ${getSentimentClass(
                      article.sentiment!
                    )}`}
                  >
                    {article.category}
                  </span> */}
                </div>
              </div>

              <h2 className="text-lg font-medium mb-2">{article.title}</h2>
              <p className="text-sm text-white/70 mb-4">{article.summary}</p>

              <div className="flex justify-between items-center mt-auto">
                <div className="flex items-center gap-2 text-xs text-white/50">
                  <Calendar className="h-3 w-3" />
                  {/* <span>{formatDate(article.publishedAt)}</span> */}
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

              {/* {article.relatedSymbols!.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="text-xs text-white/50 mb-2">
                    Related Stocks:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {article.relatedSymbols!.map((symbol) => (
                      <span
                        key={symbol}
                        className="px-2 py-0.5 text-xs bg-white/5 rounded-full"
                      >
                        {symbol}
                      </span>
                    ))}
                  </div>
                </div>
              )} */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default News;
