import React, { useState, useEffect } from "react";
import { Star, Clock, Calendar, Play } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "../style/MoviePage.css";

const API_BASE_URL = "http://localhost:8080";

export default function MovieListPage() {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const statusFromUrl = searchParams.get("status")?.toUpperCase() || "ALL";
    const [movies, setMovies] = useState([]);
    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
    const [selectedGenre, setSelectedGenre] = useState(searchParams.get("genre") || "all");
    const [selectedStatus, setSelectedStatus] = useState(statusFromUrl);
    const [sortBy, setSortBy] = useState("title");
    const [genres, setGenres] = useState(["all"]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [trailerUrl, setTrailerUrl] = useState(null);
    const [trailerError, setTrailerError] = useState(null);

    // Lấy genres 1 lần duy nhất
    useEffect(() => {
        fetchGenres();
    }, []);

    const fetchGenres = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/movies/genres`);
            setGenres(["all", ...response.data]);
        } catch (err) {
            console.error("Lỗi khi lấy thể loại:", err);
        }
    };

    // Gọi lại fetchMovies khi bộ lọc thay đổi, KHÔNG bao gồm searchTerm
    useEffect(() => {
        fetchMovies();
    }, [selectedGenre, selectedStatus, sortBy]);

    const fetchMovies = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                page: 0,
                size: 10,
                sortBy: sortBy === "release-date" ? "releaseDate" : sortBy,
                sortDir: sortBy === "release-date" ? "desc" : "asc",
                title: searchTerm || undefined,
                status: selectedStatus !== "ALL" ? selectedStatus : undefined,
                genre: selectedGenre !== "all" ? selectedGenre : undefined,
            };

            const response = await axios.get(`${API_BASE_URL}/api/movies`, {
                params
            });

            setMovies(response.data.content || []);
        } catch (err) {
            setError(`${t("common.error")}: ${err.response?.status} - ${err.response?.data?.error || err.message}`);
            setMovies([]);
        } finally {
            setLoading(false);
        }
    };

    // Cập nhật URL (giúp reload vẫn giữ filter)
    useEffect(() => {
        const params = new URLSearchParams();
        if (searchTerm) params.set("search", searchTerm);
        if (selectedStatus !== "ALL") params.set("status", selectedStatus);
        if (selectedGenre !== "all") params.set("genre", selectedGenre);
        navigate(`/movies?${params.toString()}`, { replace: true });
    }, [searchTerm, selectedStatus, selectedGenre, navigate]);

    const handleSearch = () => {
        fetchMovies(); // Gọi API chỉ khi nhấn nút hoặc Enter
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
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
            const response = await axios.get(`${API_BASE_URL}/api/movies/${movieId}/trailer`, {
                withCredentials: true,
                headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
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

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("vi-VN");
    };

    if (loading) return <div className="loading-message">{t("movies.loadingMovies")}</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="movies-container">
            {trailerUrl && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={closeTrailerModal}>×</span>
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
                        <span className="close" onClick={closeTrailerModal}>×</span>
                        <p className="error-message">{trailerError}</p>
                    </div>
                </div>
            )}

            <section className="hero-section">
                <div className="hero-content text-center">
                                <h1 className="hero-title">{t("movies.movies")}</h1>
            <p className="hero-subtitle">
                {t("movies.movieListSubtitle")}
            </p>
                </div>
            </section>

            <section className="filters-section">
                <div className="filters-content">
                    <div
                        className="search-box"
                        style={{ marginBottom: "12px" }}
                    >
                        <input
                            type="text"
                            placeholder={t("movies.searchMoviesByTitle")}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button
                            className="btn btn-primary btn-sm d-flex align-items-center justify-content-center"
                            onClick={handleSearch}
                        >
                            <i className="fas fa-search"></i> {t("movies.search")}
                        </button>
                    </div>


                    <div className="filter-options mt-3">
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="status-filter"
                        >
                            <option value="ALL">{t("movies.allMovies")}</option>
                            <option value="NOW_SHOWING">{t("movies.nowShowing")}</option>
                            <option value="COMING_SOON">{t("movies.comingSoon")}</option>
                        </select>

                        <select
                            value={selectedGenre}
                            onChange={(e) => setSelectedGenre(e.target.value)}
                            className="genre-filter"
                        >
                            {genres.map((genre) => (
                                <option key={genre} value={genre}>
                                    {genre === "all" ? t("movies.allGenres") : genre.charAt(0).toUpperCase() + genre.slice(1)}
                                </option>
                            ))}
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="sort-filter"
                        >
                            <option value="title">{t("movies.sortByName")}</option>
                            <option value="release-date">{t("movies.sortByReleaseDate")}</option>
                        </select>
                    </div>
                </div>
            </section>

            <section className="movies-grid-section">
                <div className="movies-grid-content">
                    <p className="movies-count">{t("movies.moviesFound")} {movies.length} {t("movies.movieCount")}</p>
                    <div className="movie-grid">
                        {movies.map((movie) => (
                            <div
                                key={movie.movieId}
                                className="movie-card"
                                onClick={(e) => handleMovieClick(movie.movieId, e)}
                            >
                                <div className="movie-image-wrapper">
                                    <img
                                        src={movie.posterUrl || "/placeholder.svg"}
                                        alt={movie.title}
                                        className="movie-image"
                                    />
                                    <div className="status-tag">
                                        <span className="status-text">
                                            {movie.status === "NOW_SHOWING" ? t("movies.nowShowing") : t("movies.comingSoon")}
                                        </span>
                                    </div>
                                    <div className="overlay-actions">
                                        <div className="movie-action-buttons">
                                            {movie.status === "NOW_SHOWING" && (
                                                <button
                                                    className="book-button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/booking?movie=${movie.movieId}`);
                                                    }}
                                                >
                                                    {t("movies.bookTicket")}
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-outline"
                                                onClick={(e) => handleTrailerClick(movie.movieId, e)}
                                            >
                                                <Play className="trailer-icon" />
                                                {t("movies.trailer")}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="movie-details">
                                    <h3 className="movie-title">{movie.title}</h3>
                                    <p className="movie-genre">{movie.genre || t("movies.genreNotAvailable")}</p>
                                    <div className="movie-meta">
                                        <div className="meta-item">
                                            <Clock className="meta-icon" />
                                            {movie.duration || 0} {t("movies.minutes")}
                                        </div>
                                        <div className="meta-item">
                                            <Calendar className="meta-icon" />
                                            {formatDate(movie.releaseDate) || t("movies.releaseDateNotAvailable")}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {movies.length === 0 && (
                        <div className="no-movies">
                            <p className="no-movies-text">
                                {t("movies.noMoviesFound")}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}