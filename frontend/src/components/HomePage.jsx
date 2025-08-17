import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Clock,
  Film,
} from "lucide-react";
import "../style/Home.css";

const API_BASE_URL = "http://localhost:8080";

export default function HomePage() {
  const { t } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMovie, setSelectedMovie] = useState("");
  const [selectedCinema, setSelectedCinema] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [dateOptions, setDateOptions] = useState([]);
  const [genreOptions, setGenreOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [nowShowingMovies, setNowShowingMovies] = useState([]);
  const [comingSoonMovies, setComingSoonMovies] = useState([]);
  const [heroSlider, setHeroSlider] = useState([]);
  const [newsItems, setNewsItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [trailerError, setTrailerError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlider.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [heroSlider.length]);

  useEffect(() => {
    const fetchMoviesAndFilters = async () => {
      setLoading(true);
      try {
        const headers = {};
        const userToken = localStorage.getItem("userToken");
        if (userToken) {
          headers.Authorization = `Bearer ${userToken}`;
        }

        const newsResponse = await axios.get(`${API_BASE_URL}/api/news`, {
          params: { limit: 3 },
          withCredentials: true,
          headers,
        });
        setNewsItems(newsResponse.data || []);

        const nowShowingResponse = await axios.get(
          `${API_BASE_URL}/api/movies`,
          {
            params: {
              page: 0,
              size: 6,
              sortBy: "title",
              sortDir: "asc",
              status: "NOW_SHOWING",
            },
            withCredentials: true,
            headers,
          }
        );
        setNowShowingMovies(nowShowingResponse.data.content || []);

        const comingSoonResponse = await axios.get(
          `${API_BASE_URL}/api/movies`,
          {
            params: {
              page: 0,
              size: 6,
              sortBy: "releaseDate",
              sortDir: "asc",
              status: "COMING_SOON",
            },
            withCredentials: true,
            headers,
          }
        );
        setComingSoonMovies(comingSoonResponse.data.content || []);

        const heroResponse = await axios.get(`${API_BASE_URL}/api/movies`, {
          params: {
            page: 0,
            size: 3,
            sortBy: "title",
            sortDir: "asc",
            status: "NOW_SHOWING",
          },
          withCredentials: true,
          headers,
        });
        setHeroSlider(heroResponse.data.content || []);

        const genresResponse = await axios.get(
          `${API_BASE_URL}/api/movies/genres`,
          {
            withCredentials: true,
            headers,
          }
        );
        setGenreOptions(
          genresResponse.data.map((genre) => ({
            value: genre,
            label: genre,
          }))
        );

        const statusesResponse = await axios.get(
          `${API_BASE_URL}/api/movies/statuses`,
          {
            withCredentials: true,
            headers,
          }
        );
        setStatusOptions(
          statusesResponse.data.map((status) => ({
            value: status,
            label: status,
          }))
        );

        const cinemasResponse = await axios.get(
          `${API_BASE_URL}/api/branches`,
          {
            withCredentials: true,
            headers,
          }
        );
        setCinemas(
          cinemasResponse.data.map((branch) => ({
            value: branch.id,
            label: branch.name || branch.location,
          }))
        );

        const showtimesResponse = await axios.get(
          `${API_BASE_URL}/api/showtimes`,
          {
            withCredentials: true,
            headers,
          }
        );
        const uniqueDates = [
          ...new Set(
            showtimesResponse.data.map((showtime) => {
              const date = new Date(showtime.showDateTime)
                .toISOString()
                .split("T")[0];
              return date;
            })
          ),
        ].map((date) => {
          const showDate = new Date(date);
          const dayNames = [
            "Chủ nhật",
            "Thứ 2",
            "Thứ 3",
            "Thứ 4",
            "Thứ 5",
            "Thứ 6",
            "Thứ 7",
          ];
          const dayName = dayNames[showDate.getDay()];
          return {
            value: date,
            label: `${dayName} (${showDate.getDate()}/${
              showDate.getMonth() + 1
            })`,
          };
        });
        setDateOptions(uniqueDates);

        setLoading(false);
      } catch (err) {
        setError("Không thể tải dữ liệu");
        setLoading(false);
        console.error("Lỗi khi lấy dữ liệu:", err);
      }
    };
    fetchMoviesAndFilters();
  }, []);

  useEffect(() => {
    const fetchFilteredMovies = async () => {
      const params = {
        page: 0,
        size: 6,
        sortBy: "title",
        sortDir: "asc",
      };
      if (selectedGenre) params.genre = selectedGenre;
      if (selectedStatus) params.status = selectedStatus;
      if (searchTerm) params.title = searchTerm;

      try {
        const response = await axios.get(`${API_BASE_URL}/api/movies`, {
          params,
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        });
        console.log(response.data);
      } catch (error) {
        console.error("Error fetching movies:", error);
      }
    };
    fetchFilteredMovies();
  }, [selectedGenre, selectedStatus]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlider.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + heroSlider.length) % heroSlider.length
    );
  };

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/movies`, {
          params: {
            page: 0,
            size: 10,
            sortBy: "title",
            sortDir: "asc",
            title: searchTerm,
          },
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        });
        setNowShowingMovies(response.data.content || []);
        navigate(`/movies?search=${encodeURIComponent(searchTerm)}`);
      } catch (err) {
        setError("Không thể tìm kiếm phim");
        console.error("Lỗi khi tìm kiếm phim:", err);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // const handleQuickBook = () => {
  //     if (!selectedMovie || !selectedCinema || !selectedDate) {
  //         alert("Vui lòng chọn đầy đủ thông tin!");
  //         return;
  //     }
  //     if (!currentUser) {
  //         navigate("/login");
  //         return;
  //     }
  //     navigate(`/booking?movie=${selectedMovie}&cinema=${selectedCinema}&date=${selectedDate}`);
  // };

  const handleMovieClick = (movie, e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Navigating to:", `/movie-details?id=${movie.movieId}`);
    navigate(`/movie-details?id=${movie.movieId}`);
  };

  const handleTrailerClick = async (movieId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setTrailerUrl(null);
    setTrailerError(null);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/movies/${movieId}/trailer`,
        {
          withCredentials: true,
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

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getCategoryName = (category) => {
    switch (category) {
      case "news":
        return "Tin tức";
      case "promotion":
        return "Khuyến mãi";
      case "event":
        return "Sự kiện";
      default:
        return "Khác";
    }
  };

  if (loading)
    return <div className="loading-message">{t("common.loading")}</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="homepage">
      {/* Trailer Modal */}
      {trailerUrl && (
        <div className="modal">
          <div className="modal-content">
            <button className="close" onClick={closeTrailerModal}>
              <X className="icon-sm" />
            </button>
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
            <button className="close" onClick={closeTrailerModal}>
              <X className="icon-sm" />
            </button>
            <p className="error-message">{trailerError}</p>
          </div>
        </div>
      )}

      {/* Hero Slider */}
      <section className="hero-slider">
        <div className="slider-container">
          {heroSlider.map((slide, index) => (
            <div
              key={slide.movieId}
              className={`slide ${index === currentSlide ? "active" : ""}`}
            >
              <div className="slide-content">
                <div className="slide-info">
                  <h1>{slide.title}</h1>
                  <p>{slide.description}</p>
                  <div className="home-movie-meta">
                    <span className="genre">
                      <Film className="icon-sm" /> {slide.genre}
                    </span>
                    <span className="duration">
                      <Clock className="icon-sm" /> {slide.duration} phút
                    </span>
                  </div>
                  <div className="slide-actions">
                    <button
                      className="btn-sl-second"
                      onClick={(e) => {
                        e.stopPropagation(); // Ngăn sự kiện lan tỏa
                        localStorage.setItem(
                          "movieDetailBookingInfo",
                          JSON.stringify({
                            movieId: slide.movieId,
                            movieTitle: slide.title,
                            type: "detail",
                          })
                        );
                        navigate("/booking");
                      }}
                    >
                      {t("home.bookNow")}
                    </button>
                    <button
                      className="btn-sl-second"
                      onClick={(e) => handleTrailerClick(slide.movieId, e)}
                    >
                      {t("movies.trailer")}
                    </button>
                  </div>
                </div>
              </div>
              <div className="slide-image">
                <img
                  src={slide.posterUrl || "/placeholder.svg"}
                  alt={slide.title}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="slider-dots">
          {heroSlider.map((_, index) => (
            <span
              key={index}
              className={`dot ${index === currentSlide ? "active" : ""}`}
              onClick={() => goToSlide(index)}
            ></span>
          ))}
        </div>

        <button className="slider-btn prev" onClick={prevSlide}>
          <ChevronLeft className="icon-sm" />
        </button>
        <button className="slider-btn next" onClick={nextSlide}>
          <ChevronRight className="icon-sm" />
        </button>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="home-search-container">
          <h2>Tìm kiếm phim</h2>
          <div className="search-box">
            <input
              type="text"
              placeholder={t("home.searchPlaceholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="btn-tk" onClick={handleSearch}>
              <Search className="icon-sm" /> {t("common.search")}
            </button>
          </div>
        </div>
      </section>

      {/* Movies Section */}
      <section className="movies-section">
        <div className="home-movie-container">
          <h2>{t("home.nowShowing")}</h2>
          <div className="movies-grid">
            {nowShowingMovies.map((movie) => (
              <div
                key={movie.movieId}
                className="home-movie-card"
                onClick={(e) => handleMovieClick(movie, e)}
              >
                <div className="home-movie-poster">
                  <img
                    src={movie.posterUrl || "/placeholder.svg"}
                    alt={movie.title}
                  />
                </div>
                <div className="home-movie-info">
                  <h3 className="home-movie-title">{movie.title}</h3>
                  <p className="home-movie-genre">
                    {movie.genre} • {movie.duration} phút
                  </p>
                  <div className="home-movie-actions">
                    <button
                      className="btn-dv"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (movie.status === "NOW_SHOWING") {
                          localStorage.setItem(
                            "movieDetailBookingInfo",
                            JSON.stringify({
                              movieId: movie.movieId,
                              movieTitle: movie.title,
                              type: "detail",
                            })
                          );
                          navigate("/booking");
                        } else {
                          navigate(`/movie/${movie.movieId}`); // Điều hướng đến trang chi tiết nếu không phải "NOW_SHOWING"
                        }
                      }}
                    >
                      {movie.status === "NOW_SHOWING"
                        ? t("home.bookNow")
                        : t("home.viewDetails")}
                    </button>
                    <button
                      className="btn-trl"
                      onClick={(e) => handleTrailerClick(movie.movieId, e)}
                    >
                      Trailer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="section-actions">
            <Link to="/movies?status=NOW_SHOWING" className="btn-home">
              {t("common.view")} {t("common.all")}
            </Link>
          </div>
        </div>
        l
      </section>

      <section className="movies-section">
        <div className="home-movie-container">
          <h2>{t("home.comingSoon")}</h2>
          <div className="movies-grid">
            {comingSoonMovies.map((movie) => (
              <div
                key={movie.movieId}
                className="home-movie-card"
                onClick={(e) => handleMovieClick(movie, e)}
              >
                <div className="home-movie-poster">
                  <img
                    src={movie.posterUrl || "/placeholder.svg"}
                    alt={movie.title}
                  />
                </div>
                <div className="home-movie-info">
                  <h3 className="home-movie-title">{movie.title}</h3>
                  <p className="home-movie-genre">
                    {movie.genre} • {movie.duration} phút
                  </p>
                  <p className="release-date">
                    {t("movies.releaseDate")}: {formatDate(movie.releaseDate)}
                  </p>
                  <div className="home-movie-actions">
                    <button
                      className="btn-trl"
                      onClick={(e) => handleTrailerClick(movie.movieId, e)}
                    >
                      Xem trailer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="section-actions">
            <Link to="/movies?status=COMING_SOON" className="btn-home">
              {t("common.view")} {t("common.all")}
            </Link>
          </div>
        </div>
      </section>

      {/* News Section */}
      <section className="home-news-section">
        <div className="home-new-container">
          <h2>{t("header.news")}</h2>
          <div className="home-news-grid">
            {newsItems.length === 0 ? (
              <p>Không có tin tức nào để hiển thị</p>
            ) : (
              newsItems.map((news) => (
                <article key={news.id} className="home-news-card">
                  <img
                    src={
                      news.imageUrl || "/placeholder.svg?height=200&width=300"
                    }
                    alt={news.title}
                    className="home-news-image"
                    onError={(e) => {
                      e.target.src = "/placeholder.svg?height=200&width=300";
                    }}
                  />
                  <div className="home-news-content">
                    <span className={`home-news-category ${news.category}`}>
                      {getCategoryName(news.category)}
                    </span>
                    <h3>{news.title}</h3>
                    <p>
                      {news.content.length > 100
                        ? `${news.content.substring(0, 100)}...`
                        : news.content}
                    </p>
                    <span className="home-news-date">
                      {formatDate(news.publishDate || news.createdAt)}
                    </span>
                    <Link to={`/news/${news.id}`} className="btn-info">
                      {t("news.readMore")}
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
          <div className="section-actions">
            <Link to="/news" className="btn-home">
              {t("common.view")} {t("common.all")}
            </Link>
          </div>
        </div>
      </section>

      {/* Membership Section */}
      <section className="membership-section">
        <div className="home-membership-container">
          <div className="membership-content">
            <h2>{t("home.membershipTitle")}</h2>
            <p>{t("home.membershipDesc")}</p>
            <Link to="/membership" className="btn-dk">
              {t("home.joinNow")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
