import React from "react";
import { formatTimeAgo } from "@/lib/utils";

const WatchlistNews = ({ news }: WatchlistNewsProps) => {
  if (!news || news.length === 0) {
    return (
      <div className="watchlist-empty">
        <p className="empty-description">No recent news for your watchlist yet.</p>
      </div>
    );
  }

  return (
    <div className="watchlist-news">
      {news.map((article) => (
        <a
          key={article.id}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="news-item"
        >
          <span className="news-tag">{article.related || article.category || "Market"}</span>
          <h4 className="news-title">{article.headline}</h4>
          <p className="news-summary">{article.summary}</p>
          <div className="news-meta">
            <span>{article.source}</span>
            <span className="mx-2">•</span>
            <span>{formatTimeAgo(article.datetime)}</span>
          </div>
          <span className="news-cta">Read more →</span>
        </a>
      ))}
    </div>
  );
};

export default WatchlistNews;
