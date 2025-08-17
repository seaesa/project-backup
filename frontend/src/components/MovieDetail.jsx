import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { Heart, Share2, Clock, Calendar } from "lucide-react";
import "../style/MovieDetail.css";

axios.defaults.withCredentials = true;

const API_BASE_URL = "http://localhost:8080";

const MovieDetail = () => {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const movieId = searchParams.get("id");
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [trailerUrl, setTrailerUrl] = useState(null);
    const [trailerError, setTrailerError] = useState(null);

    useEffect(() => {
        if (!movieId) {
            setError(t("movies.movieNotFound"));
            setLoading(false);
            return;
        }

        const fetchMovieDetails = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/movies/${movieId}`);
                setMovie(response.data);
            } catch (err) {
                setError(t("movies.loadMovieError"));
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMovieDetails();
    }, [movieId, t]);

    const handleTrailerClick = async (movieId, e) => {
        e.preventDefault();
        e.stopPropagation();
        setTrailerUrl(null);
        setTrailerError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/movies/${movieId}/trailer`, {
                withCredentials: true,
            });
            const url = response.data.trailerUrl;
            if (url) {
                const youtubeMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
                if (youtubeMatch) {
                    setTrailerUrl(`https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1`);
                } else {
                    setTrailerUrl(url);
                }
            } else {
                setTrailerError(t("movies.noTrailerFound"));
            }
        } catch (err) {
            setTrailerError(`${t("movies.trailerLoadError")}: ${err.response?.data?.error || err.message}`);
        }
    };

    const closeTrailerModal = () => {
        setTrailerUrl(null);
        setTrailerError(null);
    };

    const handleBooking = () => {
        localStorage.setItem(
            "movieDetailBookingInfo",
            JSON.stringify({
                movieId,
                movieTitle: movie.title,
                type: "detail",
            })
        );
        navigate("/booking");
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("vi-VN");
    };

    if (loading) return <div className="loading-message">{t("movies.loadingMovieInfo")}</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!movie) return <div className="error-message">{t("movies.movieNotFoundError")}</div>;

    return (
        <div className="movie-detail-page">
            {trailerUrl && (
                <div className="modal">
                    <div className="modal-content">
                        <button className="close" onClick={closeTrailerModal}>×</button>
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
                        <button className="close" onClick={closeTrailerModal}>×</button>
                        <p className="error-message">{trailerError}</p>
                    </div>
                </div>
            )}

            <section className="detail-hero-section">
                <div className="detail-hero-content">
                    <img src={movie.posterUrl || "/placeholder.svg"} alt={movie.title} className="poster" />
                    <div className="info">
                        <div className="badges">
                            <span className="detail-badge age">{movie.ageRating || "N/A"}</span>
                            {movie.status === "NOW_SHOWING" && <span className="detail-badge showing">{t("movies.nowShowing")}</span>}
                        </div>
                        <h2 className="title">{movie.title}</h2>
                        <div className="details">
                            <span className="detail-item">{movie.genre || t("movies.genreNotAvailable")}</span>
                                                            <span className="detail-item">
                                    <Clock size={20} strokeWidth={2} /> {movie.duration || "N/A"} {t("movies.minutes")}
                                </span>
                            <span className="detail-item">
                                    <Calendar size={20} strokeWidth={2} /> {formatDate(movie.releaseDate)}
                                </span>
                        </div>
                        <div className="actions">
                            <button onClick={handleBooking} className="btn-book">{t("movies.bookNow")}</button>
                            <button
                                className="btn-trailer"
                                onClick={(e) => handleTrailerClick(movie.movieId, e)}
                            >
                                {t("movies.trailer")}
                            </button>
                            <button
                                onClick={() => setIsFavorite(!isFavorite)}
                                className={`btn-favorite ${isFavorite ? "active" : ""}`}
                            >
                                <Heart
                                    size={20}
                                    strokeWidth={2}
                                    fill={isFavorite ? "red" : "none"}
                                    color={isFavorite ? "red" : "currentColor"}
                                />
                            </button>
                            <button
                                onClick={() => navigator.clipboard.writeText(window.location.href) || alert(t("movies.copyLinkSuccess"))}
                                className="btn-share"
                            >
                                <Share2 size={20} strokeWidth={2} />
                            </button>
                            <br />

                        </div>
                    </div>
                </div>
            </section>

            <div className="detail-container">
                <div className="grid">
                    <div className="info-section">
                        <div className="detail-card">
                            <h2 className="detail-card-title">{t("movies.movieInfo")}</h2>
                            <div className="detail-card-content">
                                <p className="description">{movie.description || t("movies.descriptionNotAvailable")}</p>
                                <div className="info-grid">
                                    <div><h4>{t("movies.director")}</h4><p>{movie.director || "N/A"}</p></div>
                                    <div><h4>{t("movies.cast")}</h4><p>{movie.cast || "N/A"}</p></div>
                                    <div><h4>{t("movies.language")}</h4><p>{movie.language || "N/A"}</p></div>
                                    <div><h4>{t("movies.country")}</h4><p>{movie.country || "N/A"}</p></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="sidebar">
                        <div className="detail-card">
                            <h2 className="detail-card-title">{t("movies.movieInfo")}</h2>
                            <div className="detail-card-content">
                                <p><strong>{t("movies.duration")}:</strong> {movie.duration || "N/A"} {t("movies.minutes")}</p>
                                <p><strong>{t("movies.movie")}:</strong> {movie.genre || "N/A"}</p>
                                <p><strong>{t("movies.ageRating")}:</strong> <span className="detail-badge">{movie.ageRating || "N/A"}</span></p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetail;