import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "../style/NewsDetail.css";

const API_BASE_URL = "http://localhost:8080";

export default function NewsDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedNews, setRelatedNews] = useState([]);

  useEffect(() => {
    const fetchNewsDetail = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`${API_BASE_URL}/api/news/${id}`);
        setNews(response.data);

        // Fetch related news (same category, excluding current news)
        if (response.data && response.data.category) {
          try {
            const relatedResponse = await axios.get(`${API_BASE_URL}/api/news`);
            const allNews = relatedResponse.data || [];

            // Filter related news: same category, different ID, limit to 3
            const related = allNews
                .filter(
                    (item) =>
                        item.category === response.data.category &&
                        item.id !== parseInt(id)
                )
                .slice(0, 3);

            setRelatedNews(related);
          } catch (relatedError) {
            console.warn("Could not fetch related news:", relatedError);
            setRelatedNews([]);
          }
        }
      } catch (err) {
        console.error("Error loading news detail:", err);
        if (err.response?.status === 404) {
          setError(t("news.detail.error.notFound"));
        } else {
          setError(t("news.detail.error.loadError"));
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchNewsDetail();
    } else {
      setError(t("news.detail.error.invalidId"));
      setLoading(false);
    }
  }, [id]);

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

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleShareClick = () => {
    if (navigator.share) {
      navigator
          .share({
            title: news.title,
            text: news.content.substring(0, 100) + "...",
            url: window.location.href,
          })
          .catch(console.error);
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard
          .writeText(window.location.href)
          .then(() => alert(t("news.detail.shareSuccess")))
          .catch(() => console.error("Could not copy to clipboard"));
    }
  };

  const handleRelatedNewsClick = (newsId) => {
    navigate(`/news/${newsId}`);
  };

  const handleBackToList = () => {
    navigate("/news");
  };

  if (loading) {
    return (
        <div className="news-detail-container">
                  <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t("news.detail.loading")}</p>
        </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="news-detail-container">
                  <div className="error-container">
          <h2>{t("news.detail.error.title")}</h2>
          <p>{error}</p>
          <button onClick={handleBackToList} className="back-btn">
            {t("news.detail.backToList")}
          </button>
        </div>
        </div>
    );
  }

  if (!news) {
    return (
        <div className="news-detail-container">
                  <div className="error-container">
          <h2>{t("news.detail.error.notFound")}</h2>
          <p>{t("news.detail.error.notFoundMessage")}</p>
          <button onClick={handleBackToList} className="back-btn">
            {t("news.detail.backToList")}
          </button>
        </div>
        </div>
    );
  }

  return (
      <div className="news-detail-container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <button onClick={handleBackToList} className="breadcrumb-link">
            {t("news.detail.breadcrumb.news")}
          </button>
          <span className="breadcrumb-separator">{">"}</span>
          <span className="breadcrumb-current">{news.title}</span>
        </nav>

        {/* Main Content */}
        <article className="news-detail-article">
          {/* Header */}
          <header className="news-header">
            <div className="news-meta">
            <span className={`news-category-badge ${news.category}`}>
              {getCategoryName(news.category)}
            </span>
              {news.featured && <span className="news-featured-badge">{t("news.detail.featured")}</span>}
            </div>
            <h1 className="news-title">{news.title}</h1>
            <div className="news-info">
              <div className="publish-info">
                <svg
                    className="icon"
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
                <span>{formatDate(news.publishDate || news.createdAt)}</span>
              </div>
              {news.views !== undefined && (
                  <div className="views-info">
                    <svg
                        className="icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <span>{news.views} {t("news.detail.views")}</span>
                  </div>
              )}
              {news.updatedAt && news.updatedAt !== news.createdAt && (
                  <div className="update-info">
                    <svg
                        className="icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                      <polyline points="23,4 23,10 17,10"></polyline>
                      <path d="M20.49,15a9,9,0,1,1-2.12-9.36L23,10"></path>
                    </svg>
                    <span>{t("news.detail.updated")} {formatDate(news.updatedAt)}</span>
                  </div>
              )}
            </div>
          </header>

          {/* Featured Image */}
          {news.imageUrl && (
              <div className="news-image-container">
                <img
                    src={news.imageUrl}
                    alt={news.title}
                    className="news-image-detail"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                />
              </div>
          )}

          {/* Content */}
          <div className="news-content">
            <div className="content-text">
              {news.content.split("\n").map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="news-actions">
            <button onClick={handleShareClick} className="action-btn share-btn">
              <svg
                  className="icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
              >
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
              {t("news.detail.share")}
            </button>
          </div>
        </article>

        {/* Related News */}
        {relatedNews.length > 0 && (
            <section className="related-news">
              <h2>{t("news.detail.relatedNews")}</h2>
              <div className="related-news-grid">
                {relatedNews.map((item) => (
                    <article
                        key={item.id}
                        className="related-news-card"
                        onClick={() => handleRelatedNewsClick(item.id)}
                    >
                      {item.imageUrl && (
                          <div className="related-news-image">
                            <img
                                src={item.imageUrl}
                                alt={item.title}
                                onError={(e) => {
                                  e.target.src =
                                      "https://via.placeholder.com/280x140?text=No+Image";
                                }}
                            />
                          </div>
                      )}
                      <div className="related-news-content">
                        <h3>{item.title}</h3>
                        <p>
                          {item.content.length > 100
                              ? `${item.content.substring(0, 100)}...`
                              : item.content}
                        </p>
                        <div className="related-news-meta">
                    <span>
                      {formatDate(item.publishDate || item.createdAt)}
                    </span>
                          {item.views !== undefined && (
                              <>
                                <span>•</span>
                                <span>{item.views} {t("news.detail.views")}</span>
                              </>
                          )}
                        </div>
                      </div>
                    </article>
                ))}
              </div>
            </section>
        )}

        {/* Back Button */}
        <div className="back-to-list">
          <button onClick={handleBackToList} className="back-btn">
            {t("news.detail.backToListButton")}
          </button>
        </div>
      </div>
  );
}