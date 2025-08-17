import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { Clock, Calendar, Play } from "lucide-react";
import "../style/CinemaPage.css";

const Cinema = ({ currentUser }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState(null);
  const [nowShowingMovies, setNowShowingMovies] = useState([]);
  const [comingSoonMovies, setComingSoonMovies] = useState([]);
  const [activeTab, setActiveTab] = useState("now-showing");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [trailerError, setTrailerError] = useState(null);
  const navigate = useNavigate();
  const { city } = useParams();
  const branchId = city || currentUser?.branchId;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN");
  };

  const handleMovieClick = (movieId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (movieId) {
      navigate(`/movie-details?id=${movieId}`);
    } else {
      console.error("movieId không hợp lệ:", movieId);
    }
  };

  const handleTrailerClick = async (movieId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setTrailerUrl(null);
    setTrailerError(null);
    try {
      const response = await axios.get(
        `http://localhost:8080/api/movies/${movieId}/trailer`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${currentUser?.token}` },
        }
      );
      const url = response.data.trailerUrl;
      if (url) {
        const youtubeMatch = url.match(
          /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
        );
        if (youtubeMatch) {
          setTrailerUrl(
            `https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1`
          );
        } else {
          setTrailerUrl(url);
        }
      } else {
        setTrailerError("Không tìm thấy trailer cho phim này");
      }
    } catch (err) {
      setTrailerError(
        "Lỗi khi tải trailer: " + (err.response?.data?.error || err.message)
      );
    }
  };

  const closeTrailerModal = () => {
    setTrailerUrl(null);
    setTrailerError(null);
  };

  useEffect(() => {
    if (!branchId) {
      setError(t("cinemas.branchNotFound"));
      return;
    }

    const fetchBranch = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/branches");
        const matched = response.data.find(
          (b) => b.branchId === Number(branchId)
        );
        if (!matched) setError(t("cinemas.branchNotFound"));
        else setBranch(matched);
      } catch (err) {
        setError(t("cinemas.loadError"));
      }
    };

    const fetchMovies = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/movies", {
          params: { page: 0, size: 100 },
        });
        const allMovies = res.data.content || [];
        const nowShowing = allMovies.filter((m) => m.status === "NOW_SHOWING");
        const comingSoon = allMovies.filter((m) => m.status === "COMING_SOON");
        setNowShowingMovies(nowShowing);
        setComingSoonMovies(comingSoon);
      } catch (err) {
        setError(t("cinemas.moviesLoadError"));
      }
    };

    setLoading(true);
    fetchBranch();
    fetchMovies().finally(() => setLoading(false));
  }, [branchId, currentUser]);

  const handleBookTicket = (movieId) => {
    navigate(`/booking?movie=${movieId}`);
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!branch) return <div>Không tìm thấy thông tin chi nhánh</div>;

  return (
    <div className="city-detail-page">
      <section className="hero-section">
        <div className="overlay"></div>
        <div className="hero-content text-center">
          <h1 className="hero-title">CIMS Cinema {branch.name}</h1>
          <p className="hero-subtitle">
            {t("cinemas.experience")} {branch.name}
          </p>
        </div>
      </section>

      <div className="cinema-container">
        <div className="cinema-info-section">
          <h2 className="section-title-cinema">Thông tin rạp</h2>
          <div className="cinema-info">
            <h3 className="cinema-name">{branch.name}</h3>
            <p className="cinema-address">{branch.address}</p>
          </div>
        </div>

        <div className="tabs-action">
          <div className="tab-list-cinema">
            <button
              className={`tab-cinema ${
                activeTab === "now-showing" ? "active" : ""
              }`}
              onClick={() => setActiveTab("now-showing")}
            >
              {t("cinemas.nowShowing")}
            </button>
            <button
              className={`tab-cinema ${
                activeTab === "coming-soon" ? "active" : ""
              }`}
              onClick={() => setActiveTab("coming-soon")}
            >
              {t("cinemas.comingSoon")}
            </button>
            <button
              className={`tab-cinema ${activeTab === "map" ? "active" : ""}`}
              onClick={() => setActiveTab("map")}
            >
              {t("cinemas.map")}
            </button>
          </div>

          {activeTab === "now-showing" && (
            <div className="tab-content-cinema">
              <div className="movie-grid-cinema">
                {nowShowingMovies.map((movie) => (
                  <div
                    key={movie.movieId}
                    className="movie-card-cinema"
                    onClick={(e) => handleMovieClick(movie.movieId, e)}
                  >
                    <div className="movie-image-wrapper">
                      <img
                        src={movie.posterUrl || "/placeholder.svg"}
                        alt={movie.title}
                        className="movie-image"
                      />
                      <span className="age-badge">{movie.ageRating}</span>
                      <div className="overlay-actions-cinema">
                        <div className="action-buttons-cinema">
                          <button
                            className="book-button"
                            onClick={() => handleBookTicket(movie.movieId)}
                          >
                            {t("home.bookNow")}
                          </button>
                          <button
                            className="btn btn-outline"
                            onClick={(e) =>
                              handleTrailerClick(movie.movieId, e)
                            }
                          >
                            <Play className="trailer-icon" /> Trailer
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="movie-info-cinema">
                      <h3 className="movie-title-cinema">{movie.title}</h3>
                      <p className="movie-genre-cinema">
                        {movie.genre || "Chưa có thể loại"}
                      </p>
                      <div className="movie-meta">
                        <div className="meta-item">
                          <Clock className="meta-icon" />
                          {movie.duration || 0} phút
                        </div>
                        <div className="meta-item">
                          <Calendar className="meta-icon" />
                          {formatDate(movie.releaseDate) || "Chưa có ngày"}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {nowShowingMovies.length === 0 && (
                  <p>{t("cinemas.noMoviesShowing")}</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "coming-soon" && (
            <div className="tab-content-cinema">
              <div className="movie-grid-cinema">
                {comingSoonMovies.map((movie) => (
                  <div
                    key={movie.movieId}
                    className="movie-card-cinema"
                    onClick={(e) => handleMovieClick(movie.movieId, e)}
                  >
                    <div className="movie-image-wrapper">
                      <img
                        src={movie.posterUrl || "/placeholder.svg"}
                        alt={movie.title}
                        className="movie-image"
                      />
                      <span className="age-badge">{movie.ageRating}</span>
                      <div className="overlay-actions">
                        <div className="action-buttons">
                          <button
                            className="btn btn-outline"
                            onClick={(e) =>
                              handleTrailerClick(movie.movieId, e)
                            }
                          >
                            <Play className="trailer-icon" /> Trailer
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="movie-info-cinema">
                      <h3 className="movie-title-cinema">{movie.title}</h3>
                      <p className="movie-genre-cinema">
                        {movie.genre || "Chưa có thể loại"}
                      </p>
                      <div className="movie-meta">
                        <div className="meta-item">
                          <Clock className="meta-icon" />
                          {movie.duration || 0} phút
                        </div>
                        <div className="meta-item">
                          <Calendar className="meta-icon" />
                          {formatDate(movie.releaseDate) || "Chưa có ngày"}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {comingSoonMovies.length === 0 && (
                  <p>{t("cinemas.noMoviesComing")}</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "map" && (
            <div className="tab-content">
              <div className="map-section">
                <h3 className="map-title">Vị trí: {branch.name}</h3>
                <div className="map-card">
                  {branch.mapUrl ? (
                    <iframe
                      src={branch.mapUrl}
                      width="100%"
                      height="400"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="map-iframe"
                    />
                  ) : (
                    <p className="error-message">{t("cinemas.noMap")}</p>
                  )}
                </div>
                <div className="map-action">
                  <button
                    className="btn-book"
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          branch.address
                        )}`,
                        "_blank"
                      )
                    }
                  >
                    ➡ {t("cinemas.directions")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="movies-container">
        {trailerUrl && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={closeTrailerModal}>
                ×
              </span>
              <iframe
                width="100%"
                height="400"
                src={trailerUrl}
                title="Trailer"
                frameBorder="0"
                allow="autoplay; encrypted-media"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}
        {trailerError && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={closeTrailerModal}>
                ×
              </span>
              <p className="error-message">{trailerError}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cinema;
