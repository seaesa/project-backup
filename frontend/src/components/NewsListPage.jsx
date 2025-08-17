import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "../style/NewsList.css";

const API_BASE_URL = "http://localhost:8080";

export default function NewsListPage() {
  const { t } = useTranslation();
  const [news, setNews] = useState([]);
  const [filteredNews, setFilteredNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNews();
  }, []);

  useEffect(() => {
    filterNews();
  }, [news, searchTerm, selectedCategory]);

  const fetchNews = async () => {
    try {
      const headers = {};

      // 🟢 Chỉ gắn Authorization nếu thực sự cần!
      const token = localStorage.getItem("userToken");
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await axios.get(`${API_BASE_URL}/api/news`, {
        withCredentials: true, // Optional: chỉ cần nếu BE xài session/cookie
        headers,
      });

      setNews(response.data || []);
      setError("");
    } catch (error) {
      console.error("Error fetching news:", error);
      setError(t("news.list.error.loadError"));
    } finally {
      setLoading(false);
    }
  };

  const filterNews = () => {
    let filtered = news;

    if (selectedCategory !== "all") {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(
          (item) =>
              item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredNews(filtered);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getCategoryName = (category) => {
    switch (category) {
      case "news":
        return t("news.detail.category.news");
      case "promotion":
        return t("news.detail.category.promotion");
      case "event":
        return t("news.detail.category.event");
      default:
        return t("news.detail.category.other");
    }
  };

  if (error) {
    return (
        <div className="error-container">
          <div className="error-card">
            <h2>{t("news.list.error.title")}</h2>
            <p>{error}</p>
            <button onClick={fetchNews} className="retry-btn">
              {t("news.list.error.retry")}
            </button>
          </div>
        </div>
    );
  }

  return (
      <div className="news-container">
        {/* Hero Section */}
        <div className="news-hero-section">
          <div className="hero-overlay"></div>
          <div className="news-hero-content">
            <h1>{t("news.list.hero.title")}</h1>
            <p>
              {t("news.list.hero.subtitle")}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="container">
          {/* Search and Filter */}
          <div className="news-filters-section">
            <div className="news-search-container">
              <div className="search-input-wrapper">
                <svg
                    className="search-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <input
                    type="text"
                    placeholder={t("news.list.search.placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
              </div>
              <div className="filter-wrapper">
                <svg
                    className="filter-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                  <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"></polygon>
                </svg>
                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="category-select"
                >
                  <option value="all">{t("news.list.filter.allCategories")}</option>
                  <option value="news">{t("news.list.filter.news")}</option>
                  <option value="promotion">{t("news.list.filter.promotion")}</option>
                  <option value="event">{t("news.list.filter.event")}</option>
                </select>
              </div>
            </div>
          </div>

          {/* News Grid */}
          {loading ? (
              <div className="news-grid-list">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="news-card-list skeleton">
                      <div className="news-image-wrapper">
                        <div className="skeleton-image"></div>
                      </div>
                      <div className="news-content">
                        <div className="skeleton-line short"></div>
                        <div className="skeleton-line"></div>
                        <div className="skeleton-line medium"></div>
                      </div>
                    </div>
                ))}
              </div>
          ) : filteredNews.length === 0 ? (
              <div className="no-results">
                <h3 className="no-results-text">{t("news.list.noResults.title")}</h3>
                <p>
                  {t("news.list.noResults.subtitle")}
                </p>
              </div>
          ) : (
              <div className="news-grid-list">
                {filteredNews.map((newsItem) => (
                    <article key={newsItem.id} className="news-card-list">
                      <div className="news-image-wrapper">
                        <img
                            src={
                                newsItem.imageUrl ||
                                "https://via.placeholder.com/400x200?text=No+Image"
                            }
                            alt={newsItem.title}
                            className="news-image"
                            onError={(e) => {
                              e.target.src =
                                  "https://via.placeholder.com/400x200?text=No+Image";
                            }}
                        />
                        <div className="news-badges">
                    <span className={`category-badge ${newsItem.category}`}>
                      {getCategoryName(newsItem.category)}
                    </span>
                          {newsItem.featured && (
                              <span className="featured-badge">{t("news.list.featured")}</span>
                          )}
                        </div>
                      </div>
                      <div className="news-content-list">
                        <div className="news-meta-list">
                          <svg
                              className="clock-icon"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12,6 12,12 16,14"></polyline>
                          </svg>
                          <span>
                      {formatDate(newsItem.publishDate || newsItem.createdAt)}
                    </span>
                          {newsItem.views !== undefined && (
                              <>
                                <span>•</span>
                                <span>{newsItem.views} {t("news.list.views")}</span>
                              </>
                          )}
                        </div>
                        <h3 className="news-title-list">{newsItem.title}</h3>
                        <p className="news-description">
                          {newsItem.content.length > 150
                              ? `${newsItem.content.substring(0, 150)}...`
                              : newsItem.content}
                        </p>
                        <Link to={`/news/${newsItem.id}`} className="read-more-btn">
                          {t("news.list.readMore")}
                          <svg
                              className="arrow-icon"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          >
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12,5 19,12 12,19"></polyline>
                          </svg>
                        </Link>
                      </div>
                    </article>
                ))}
              </div>
          )}
        </div>
      </div>
  );
}