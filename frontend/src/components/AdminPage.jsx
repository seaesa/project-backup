import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/AdminPage.css";
import DiscountManagement from "./DiscountManagement";
import NewsManagement from "./NewsManagement";
import MembershipManagement from "./MembershipManagement";

function AdminPage({ currentUser }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [uploadingTrailer, setUploadingTrailer] = useState(false);
  const [movies, setMovies] = useState([]);
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [newMovie, setNewMovie] = useState({
    title: "",
    description: "",
    duration: "",
    genre: "",
    trailerUrl: "",
    releaseDate: "",
    posterUrl: "",
    status: "NOW_SHOWING",
  });
  const [showMovieDeleteModal, setShowMovieDeleteModal] = useState(false);
  const [movieToDelete, setMovieToDelete] = useState(null);
  const [error, setError] = useState(null);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [users, setUsers] = useState([]);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [newAccount, setNewAccount] = useState({
    email: "",
    password: "",
    fullName: "",
    phoneNumber: "",
    branchId: "",
    role: "STAFF", // Mặc định là STAFF
  });
  const [members, setMembers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [showEditAccountForm, setShowEditAccountForm] = useState(false); // State để hiển thị form chỉnh sửa
  const [editingUser, setEditingUser] = useState(null); // State để lưu người dùng đang chỉnh sửa
  const [searchTerm, setSearchTerm] = React.useState(""); // Thêm state cho tìm kiếm
  const [showBanUnbanModal, setShowBanUnbanModal] = useState(false);
  const [userToBanUnban, setUserToBanUnban] = useState(null);
  const [banUnbanAction, setBanUnbanAction] = useState("");
  const [rooms, setRooms] = useState([]);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [newRoom, setNewRoom] = useState({
    auditoriumID: "",
    branchId: "",
    name: "",
    capacity: "",
    equipment: "",
  });
  const [showRoomDeleteModal, setShowRoomDeleteModal] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState(null);
  const [locationFilter, setLocationFilter] = useState("all");
  const [screeningPeriods, setScreeningPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScreeningPeriodForm, setShowScreeningPeriodForm] = useState(false);
  const [editingScreeningPeriod, setEditingScreeningPeriod] = useState(null);
  const [newScreeningPeriod, setNewScreeningPeriod] = useState({
    movieId: "",
    branchId: "",
    startDate: "",
    endDate: "",
  });
  const [showScreeningPeriodDeleteModal, setShowScreeningPeriodDeleteModal] =
    useState(false);
  const [screeningPeriodToDelete, setScreeningPeriodToDelete] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [showShowtimeForm, setShowShowtimeForm] = useState(false);
  const [editingShowtime, setEditingShowtime] = useState(null);
  const [newShowtime, setNewShowtime] = useState({
    branchId: "",
    movieId: "",
    periodId: "",
    auditoriumId: "",
    date: "",
    time: "",
    endTime: "",
  });
  const [showShowtimeDeleteModal, setShowShowtimeDeleteModal] = useState(false);
  const [showtimeToDelete, setShowtimeToDelete] = useState(null);
  const [showtimeFilters, setShowtimeFilters] = useState({
    date: "",
    movie: "",
    branchId: "all",
    status: "all",
  });
  const [branches, setBranches] = useState([]);
  const [successMessage, setSuccessMessage] = useState(null);
  const [seats, setSeats] = useState([]);
  const [auditoriumFilter, setAuditoriumFilter] = useState("all");
  const [showSeatForm, setShowSeatForm] = useState(false);
  const [editingSeat, setEditingSeat] = useState(null);
  const [seatTypeFilter, setSeatTypeFilter] = useState("all");
  const [seatRowFilter, setSeatRowFilter] = useState("all");
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTicketsSold, setTotalTicketsSold] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiPredictions, setAiPredictions] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);

  const [currentPage, setCurrentPage] = useState({
    movies: 1,
    users: 1,
    rooms: 1,
    screeningPeriods: 1,
    showtimes: 1,
    seats: 1,
  });
  const itemsPerPage = 10;

  const navigate = useNavigate();
  const API_BASE_URL = "http://localhost:8080";

  const paginate = (tab, pageNumber) => {
    setCurrentPage((prev) => ({ ...prev, [tab]: pageNumber }));
  };

  const getPaginationRange = (currentPage, totalPages, siblingCount = 1) => {
    const totalPageNumbers = siblingCount * 2 + 5;

    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 2);
    const rightSiblingIndex = Math.min(
      currentPage + siblingCount,
      totalPages - 1
    );

    const showLeftDots = leftSiblingIndex > 2;
    const showRightDots = rightSiblingIndex < totalPages - 1;

    const range = [];

    range.push(1); // Trang đầu

    if (showLeftDots) {
      range.push("...");
    }

    for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
      range.push(i);
    }

    if (showRightDots) {
      range.push("...");
    }

    range.push(totalPages); // Trang cuối

    return range;
  };

  useEffect(() => {
    if (!currentUser?.token) {
      navigate("/login");
      return;
    }
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/accounts`, {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        console.log("Dữ liệu người dùng:", response.data);
        setUsers(response.data || []);
      } catch (error) {
        let errorMessage = "Lỗi khi tải danh sách người dùng";
        if (error.response) {
          if (error.response.status === 403) {
            errorMessage = "Bạn không có quyền truy cập danh sách người dùng";
          } else if (error.response.status === 400) {
            errorMessage = "Yêu cầu không hợp lệ";
          } else {
            errorMessage =
              error.response.data.error ||
              error.response.data.message ||
              errorMessage;
          }
        } else {
          errorMessage = error.message;
        }
        setError(errorMessage);
        console.error("Error fetching users:", error);
      }
    };

    const fetchMovies = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/movies`, {
          params: {
            page: 0,
            size: 100,
            sortBy: "title",
            sortDir: "asc",
          },
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        setMovies(response.data.content || []);
      } catch (error) {
        setError(error.response ? error.response.data.message : error.message);
        console.error("Error fetching movies:", error);
      }
    };

    const fetchBranches = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/branches`, {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
          withCredentials: true,
        });
        console.log("Branches response:", response.data);
        setBranches(
          response.data.map((branch) => ({
            branchId: branch.branchId,
            name: branch.name,
          })) || []
        );
      } catch (error) {
        console.error(
          "Error fetching branches:",
          error.response?.data || error.message
        );
        setError(
          error.response?.data?.message || "Lỗi khi tải danh sách chi nhánh"
        );
      }
    };

    const fetchShowtimes = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/showtimes`, {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        setShowtimes(response.data);
      } catch (error) {
        console.error(
          "Error fetching showtimes:",
          error.response ? error.response.data : error.message
        );
      }
    };

    const fetchRooms = async () => {
      console.log("Fetching rooms...");
      try {
        const response = await axios.get(`${API_BASE_URL}/api/auditoriums`, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
          withCredentials: true,
        });
        console.log("Rooms data:", response.data);
        setRooms(response.data || []);
      } catch (error) {
        console.error(
          "Error fetching rooms:",
          error.response?.data || error.message
        );
        setError(error.response ? error.response.data.message : error.message);
      }
    };

    const fetchScreeningPeriods = async () => {
      try {
        const params = branchFilter !== "all" ? { branchId: branchFilter } : {};
        const response = await axios.get(
          `${API_BASE_URL}/api/screening-periods`,
          {
            headers: { Authorization: `Bearer ${currentUser.token}` },
            withCredentials: true,
          }
        );
        setScreeningPeriods(response.data || []);
        console.log("Screening periods:", response.data);
      } catch (error) {
        setError(error.response ? error.response.data.message : error.message);
        console.error("Error fetching screening periods:", error);
      }
    };

    const fetchSeats = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/seats`, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
          withCredentials: true,
        });
        console.log("Fetched all seats:", response.data);
        setSeats(response.data || []);
      } catch (error) {
        setError(error.response?.data?.message || "Lỗi khi tải tất cả ghế");
        console.error("Error fetching all seats:", error);
      }
    };

    const fetchAIData = async () => {
      setAiLoading(true);
      setAiError(null);

      try {
        // Gọi API để lấy insights từ Python AI
        const insightsRes = await axios.get(
          `${API_BASE_URL}/api/ai/generate-report`,
          {
            headers: { Authorization: `Bearer ${currentUser.token}` },
          }
        );
        setAiInsights(insightsRes.data);
        console.log("AI Insights sau khi fetch:", insightsRes.data);

        // Gọi API để lấy dự đoán
        const predictionsRes = await axios.get(
          `${API_BASE_URL}/api/ai/predict-revenue`,
          {
            headers: { Authorization: `Bearer ${currentUser.token}` },
          }
        );
        setAiPredictions(predictionsRes.data);

        // Gọi API để lấy gợi ý
        const suggestionsRes = await axios.get(
          `${API_BASE_URL}/api/ai/get-suggestions`,
          {
            headers: { Authorization: `Bearer ${currentUser.token}` },
          }
        );
        setAiSuggestions(suggestionsRes.data.suggestions || []);
      } catch (error) {
        setAiError(error.response?.data?.message || "Lỗi khi tải dữ liệu AI");
        console.error("AI Error:", error);
      } finally {
        setAiLoading(false);
      }
    };

    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMovies(),
          fetchScreeningPeriods(),
          fetchShowtimes(),
          fetchBranches(),
          fetchRooms(),
          fetchUser(),
          fetchSeats(),
          fetchAIData(),
        ]);
      } catch (error) {
        setError("Error fetching data");
        console.error("Error in fetchData:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser, navigate, API_BASE_URL]);

  const handleAddMovie = () => {
    setShowMovieForm(true);
    setEditingMovie(null);
    setNewMovie({
      title: "",
      description: "",
      duration: "",
      genre: "",
      trailerUrl: "",
      releaseDate: "",
      posterUrl: "",
      status: "NOW_SHOWING",
      ageRating: "",
      director: "",
      cast: "",
      language: "",
      country: "",
    });
  };

  const handleEditMovie = (movie) => {
    setShowMovieForm(true);
    setEditingMovie(movie);
    setNewMovie({
      movieId: movie.movieId,
      title: movie.title || "",
      description: movie.description || "",
      duration: movie.duration || "",
      genre: movie.genre || "",
      trailerUrl: movie.trailerUrl || "",
      releaseDate: movie.releaseDate || "",
      posterUrl: movie.posterUrl || "",
      status: movie.status || "NOW_SHOWING",
      ageRating: movie.ageRating || "",
      director: movie.director || "",
      cast: movie.cast || "",
      language: movie.language || "",
      country: movie.country || "",
    });
  };

  const handleDeleteMovie = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/movies/${id}`, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      });
      setMovies(movies.filter((movie) => movie.movieId !== id));
      setShowMovieDeleteModal(false);
      setMovieToDelete(null);
    } catch (error) {
      setError(error.response ? error.response.data.message : error.message);
      console.error("Error deleting movie:", error);
    }
  };

  const confirmDeleteMovie = (movie) => {
    setMovieToDelete(movie);
    setShowMovieDeleteModal(true);
  };

  const handleSubmitMovie = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newMovie,
        duration: parseInt(newMovie.duration) || null, // Convert duration to number
      };
      if (editingMovie) {
        const updatedMovie = await axios.put(
          `${API_BASE_URL}/api/movies/${editingMovie.movieId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          }
        );
        setMovies(
          movies.map((movie) =>
            movie.movieId === editingMovie.movieId ? updatedMovie.data : movie
          )
        );
      } else {
        const createdMovie = await axios.post(
          `${API_BASE_URL}/api/movies`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          }
        );
        setMovies([...movies, createdMovie.data]);
      }
      setShowMovieForm(false);
      setNewMovie({
        title: "",
        description: "",
        duration: "",
        genre: "",
        trailerUrl: "",
        releaseDate: "",
        posterUrl: "",
        status: "NOW_SHOWING",
        ageRating: "",
        director: "",
        cast: "",
        language: "",
        country: "",
      });
      setError(null);
    } catch (error) {
      setError(error.response ? error.response.data.message : error.message);
      console.error("Error saving movie:", error);
    }
  };

  useEffect(() => {
    if (!currentUser?.token) return;

    const fetchStatistics = async () => {
      try {
        const [ticketSummaryRes, membersRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/statistics/ticket-sales-summary`, {
            headers: { Authorization: `Bearer ${currentUser.token}` },
            withCredentials: true,
          }),
          axios.get(`${API_BASE_URL}/api/statistics/total-members`, {
            headers: { Authorization: `Bearer ${currentUser.token}` },
            withCredentials: true,
          }),
        ]);
        setTotalRevenue(ticketSummaryRes.data.TotalRevenue || 0);
        setTotalTicketsSold(ticketSummaryRes.data.TotalTicketsSold || 0);
        setTotalMembers(membersRes.data.TotalMembers || 0);
        setError(null);
      } catch (err) {
        if (err.response) {
          console.error(
            "Response error:",
            err.response.status,
            err.response.data
          );
        } else if (err.request) {
          console.error("No response received:", err.request);
        } else {
          console.error("Error setting up request:", err.message);
        }
        setError("Lỗi khi tải dữ liệu thống kê");
      }
    };

    fetchStatistics();
  }, [currentUser]);

  const renderDashboard = () => (
    <div>
      <h2 className="section-title">{t("admin.dashboard")}</h2>
      <div className="dashboard-grid">
        <div
          className="dashboard-card"
          onClick={() => navigate("/statistics/revenue")}
          style={{ cursor: "pointer" }}
        >
          <h3 className="card-title">{t("admin.totalRevenue")}</h3>
          <p className="card-value">{totalRevenue.toLocaleString()} VNĐ</p>
        </div>

        <div
          className="dashboard-card"
          onClick={() => navigate("/statistics/tickets")}
          style={{ cursor: "pointer" }}
        >
          <h3 className="card-title">{t("admin.ticketsSold")}</h3>
          <p className="card-value">{totalTicketsSold.toLocaleString()}</p>
        </div>

        <div className="dashboard-card">
          <h3 className="card-title">{t("admin.nowShowing")}</h3>
          <p className="card-value">
            {movies
              ? movies.filter((m) => m.status === "NOW_SHOWING").length
              : 0}
          </p>
        </div>

        <div
          className="dashboard-card"
          onClick={() => navigate("/statistics/members")}
          style={{ cursor: "pointer" }}
        >
          <h3 className="card-title">{t("admin.members")}</h3>
          <p className="card-value">{totalMembers.toLocaleString()}</p>
        </div>
      </div>
      {/* Phần AI Insights */}
      <div className="ai-dashboard-section">
        <h3 className="ai-section-subtitle">{t("admin.aiAnalysis")}</h3>

        {aiLoading && <p className="loading-message">{t("admin.aiLoading")}</p>}
        {aiError && <p className="error-message">{t("admin.aiError")}</p>}

        {aiInsights && (
          <div className="ai-insights-container">
            <div className="ai-insight-card">
              <h4>{t("admin.currentAnalysis")}</h4>
              {aiInsights?.currentPeriod?.date &&
              aiInsights?.currentPeriod?.revenue !== undefined ? (
                <>
                  <p>
                    {t("admin.month")}: {aiInsights.currentPeriod.date}
                  </p>
                  <p>
                    {t("admin.revenue")}:{" "}
                    {aiInsights.currentPeriod.revenue.toLocaleString()} VNĐ
                  </p>
                  <p>
                    {t("admin.tickets")}: {aiInsights.currentPeriod.tickets}
                  </p>
                </>
              ) : (
                <p>{t("admin.noCurrentData")}</p>
              )}
            </div>

            <div className="ai-insight-card">
              <h4>{t("admin.comparison")}</h4>
              {aiInsights?.comparison?.monthOverMonth ? (
                <p>
                  {t("admin.previousMonth")}:{" "}
                  {aiInsights.comparison.monthOverMonth.changePercent}% (
                  {aiInsights.comparison.monthOverMonth.trend === "up"
                    ? "↑"
                    : "↓"}
                  )
                </p>
              ) : (
                <p>{t("admin.noMonthlyData")}</p>
              )}

              {aiInsights?.comparison?.vsAverage ? (
                <p>
                  {t("admin.average")}:{" "}
                  {aiInsights.comparison.vsAverage.differencePercent}% (
                  {aiInsights.comparison.vsAverage.status === "above"
                    ? "↑"
                    : "↓"}
                  )
                </p>
              ) : (
                <p>{t("admin.noAverageData")}</p>
              )}

              {aiInsights?.comparison?.yearOverYear?.available && (
                <p>
                  {t("admin.samePeriodLastYear")}:{" "}
                  {aiInsights.comparison.yearOverYear.changePercent}% (
                  {aiInsights.comparison.yearOverYear.trend === "up"
                    ? "↑"
                    : "↓"}
                  )
                </p>
              )}
            </div>
          </div>
        )}

        {aiPredictions && (
          <div className="ai-predictions">
            <h4>{t("admin.revenueForecast")}</h4>
            <div className="prediction-chart">
              {aiPredictions.dates.map((date, index) => (
                <div key={index} className="prediction-bar">
                  <div className="prediction-label">{date}</div>
                  <div className="prediction-value-container">
                    <div
                      className="prediction-value"
                      style={{
                        height: `${Math.min(
                          100,
                          (aiPredictions.predictions[index] /
                            (totalRevenue / 6)) *
                            100
                        )}%`,
                        backgroundColor: "#4CAF50",
                      }}
                    >
                      {aiPredictions.predictions[index].toLocaleString()} VNĐ
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {aiSuggestions.length > 0 && (
          <div className="ai-suggestions">
            <h4>{t("admin.aiSuggestions")}</h4>
            <ul>
              {aiSuggestions.map((suggestion, index) => (
                <li key={index} className={`suggestion-${suggestion.type}`}>
                  <strong>{suggestion.type}:</strong> {suggestion.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {error && (
        <p style={{ color: "red" }}>
          {t("admin.error")}: {error}
        </p>
      )}
    </div>
  );

  const renderMovieManagement = () => {
    const indexOfLastItem = currentPage.movies * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentMovies = movies.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(movies.length / itemsPerPage);

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("admin.movieManagement")}</h2>
          <button className="add-button" onClick={handleAddMovie}>
            {t("admin.addMovie")}
          </button>
        </div>
        {error && (
          <div className="error-message">
            {t("admin.error")}: {error}
          </div>
        )}
        {showMovieForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">
                  {editingMovie ? t("admin.editMovie") : t("admin.addMovie")}
                </h3>
                <button
                  className="close-button"
                  onClick={() => setShowMovieForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitMovie} className="form-grid">
                <div className="input-group">
                  <label className="input-label">{t("admin.movieTitle")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.movieTitle")}
                    value={newMovie.title || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, title: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.movieDescription")}
                  </label>
                  <textarea
                    placeholder={t("admin.movieDescription")}
                    value={newMovie.description || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, description: e.target.value })
                    }
                    className="input-field"
                    rows="4"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.movieDuration")}
                  </label>
                  <input
                    type="number"
                    placeholder={t("admin.movieDuration")}
                    value={newMovie.duration || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, duration: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.movieGenre")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.movieGenre")}
                    value={newMovie.genre || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, genre: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.ageRating")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.ageRatingPlaceholder")}
                    value={newMovie.ageRating || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, ageRating: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.director")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.directorPlaceholder")}
                    value={newMovie.director || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, director: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.cast")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.castPlaceholder")}
                    value={newMovie.cast || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, cast: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.language")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.languagePlaceholder")}
                    value={newMovie.language || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, language: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.country")}</label>
                  <input
                    type="text"
                    placeholder={t("admin.countryPlaceholder")}
                    value={newMovie.country || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, country: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.trailer")}</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleTrailerUpload}
                    className="input-field"
                  />
                  {newMovie.trailerUrl && (
                    <div style={{ marginTop: "10px" }}>
                      <p style={{ color: "green" }}>
                        {t("admin.trailerUploaded")}
                      </p>
                      <video
                        controls
                        src={newMovie.trailerUrl}
                        style={{
                          width: "100%",
                          maxWidth: "500px",
                          marginTop: "10px",
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.releaseDate")}
                  </label>
                  <input
                    type="date"
                    value={newMovie.releaseDate || ""}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, releaseDate: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.poster")}</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    className="input-field"
                  />
                  {uploadingPoster && (
                    <p style={{ color: "blue" }}>{t("admin.uploadingImage")}</p>
                  )}
                  {newMovie.posterUrl && (
                    <div style={{ marginTop: "10px" }}>
                      <p style={{ color: "green" }}>
                        {t("admin.posterUploaded")}
                      </p>
                      <img
                        src={newMovie.posterUrl}
                        alt={t("admin.posterPreview")}
                        style={{
                          width: "200px",
                          height: "auto",
                          border: "1px solid #ccc",
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.movieStatus")}
                  </label>
                  <select
                    value={newMovie.status || "COMING_SOON"}
                    onChange={(e) =>
                      setNewMovie({ ...newMovie, status: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="NOW_SHOWING">
                      {t("admin.movieStatusNowShowing")}
                    </option>
                    <option value="COMING_SOON">
                      {t("admin.movieStatusComingSoon")}
                    </option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {editingMovie ? t("admin.save") : t("admin.save")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMovieForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showMovieDeleteModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-content">
              <h3 className="admin-modal-title">
                {t("admin.confirmDeleteMovie")}
              </h3>
              <p className="admin-modal-text">
                {t("admin.confirmDeleteMovie")} "{movieToDelete.title}"?
              </p>
              <div className="admin-modal-actions">
                <button
                  onClick={() => handleDeleteMovie(movieToDelete.movieId)}
                  className="submit-button"
                >
                  {t("admin.confirm")}
                </button>
                <button
                  onClick={() => setShowMovieDeleteModal(false)}
                  className="cancel-button"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.movieTitle")}</th>
                <th>{t("admin.movieGenre")}</th>
                <th>{t("admin.movieDuration")}</th>
                <th>{t("admin.ageRating")}</th>
                <th>{t("admin.director")}</th>
                <th>{t("admin.cast")}</th>
                <th>{t("admin.language")}</th>
                <th>{t("admin.country")}</th>
                <th>{t("admin.movieStatus")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {currentMovies.map((movie) => (
                <tr key={movie.movieId}>
                  <td>{movie.title || "N/A"}</td>
                  <td>{movie.genre || "N/A"}</td>
                  <td>{movie.duration ? `${movie.duration} phút` : "N/A"}</td>
                  <td>{movie.ageRating || "N/A"}</td>
                  <td>{movie.director || "N/A"}</td>
                  <td>{movie.cast || "N/A"}</td>
                  <td>{movie.language || "N/A"}</td>
                  <td>{movie.country || "N/A"}</td>
                  <td>
                    <span
                      className={
                        movie.status === "NOW_SHOWING"
                          ? "status-active"
                          : "status-upcoming"
                      }
                    >
                      {movie.status === "NOW_SHOWING"
                        ? t("admin.movieStatusNowShowing")
                        : t("admin.movieStatusComingSoon")}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-button"
                        onClick={() => handleEditMovie(movie)}
                      >
                        {t("admin.edit")}
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => confirmDeleteMovie(movie)}
                      >
                        {t("admin.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {movies.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => paginate("movies", currentPage.movies - 1)}
              disabled={currentPage.movies === 1}
            >
              {t("admin.previous")}
            </button>

            {getPaginationRange(currentPage.movies, totalPages).map(
              (item, index) =>
                item === "..." ? (
                  <span key={`dots-${index}`} className="pagination-button">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    className={`pagination-button ${
                      currentPage.movies === item ? "active" : ""
                    }`}
                    onClick={() => paginate("movies", item)}
                  >
                    {item}
                  </button>
                )
            )}

            <button
              className="pagination-button"
              onClick={() => paginate("movies", currentPage.movies + 1)}
              disabled={currentPage.movies === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.total")}: {movies.length}{" "}
              {t("admin.movie").toLowerCase()}
            </span>
          </div>
        )}
      </div>
    );
  };

  const handlePosterUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");
    formData.append("folder", "CIMS_posters");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dzaja457b/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (data.secure_url) {
        setNewMovie((prev) => ({
          ...prev,
          posterUrl: data.secure_url,
        }));
      } else {
        throw new Error("Không nhận được URL ảnh.");
      }
    } catch (err) {
      alert("Upload thất bại: " + err.message);
    }
  };

  const handleTrailerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Kiểm tra loại file
    if (!file.type.startsWith("video/")) {
      alert("Vui lòng chọn file video hợp lệ (mp4, webm, v.v.)");
      return;
    }

    // Tuỳ chọn: giới hạn kích thước (ví dụ 100MB)
    const MAX_SIZE_MB = 100;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`Video quá lớn! Giới hạn: ${MAX_SIZE_MB}MB`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");
    formData.append("folder", "CIMS_trailers");

    try {
      setUploadingTrailer(true); // nếu có state
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dzaja457b/video/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (data.secure_url) {
        setNewMovie((prev) => ({
          ...prev,
          trailerUrl: data.secure_url,
        }));
      } else {
        throw new Error("Upload không thành công.");
      }
    } catch (err) {
      alert("Upload trailer thất bại: " + err.message);
    } finally {
      setUploadingTrailer(false);
    }
  };

  const renderUserManagement = () => {
    const handleBanUnban = async (accountId, isActive) => {
      try {
        const endpoint = isActive
          ? `${API_BASE_URL}/api/accounts/${accountId}/ban`
          : `${API_BASE_URL}/api/accounts/${accountId}/unban`;
        const response = await axios.post(
          endpoint,
          {},
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          }
        );
        setUsers(
          users.map((user) =>
            user.accountId === accountId ? { ...user, active: !isActive } : user
          )
        );
        setSuccessMessage(
          response.data.message || isActive
            ? t("admin.accountBanned")
            : t("admin.accountUnbanned")
        );
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        let errorMessage = t("admin.changeAccountStatusError");
        if (error.response) {
          if (error.response.status === 403) {
            errorMessage = t("admin.noPermissionChangeStatus");
          } else {
            errorMessage =
              error.response.data.error ||
              error.response.data.message ||
              errorMessage;
          }
        } else {
          errorMessage = error.message;
        }
        setError(errorMessage);
        console.error("Error banning/unbanning user:", error);
        setTimeout(() => setError(null), 5000);
      }
    };

    const confirmBanUnban = (user, action) => {
      setUserToBanUnban(user);
      setBanUnbanAction(action);
      setShowBanUnbanModal(true);
    };

    const handleConfirmBanUnban = () => {
      if (userToBanUnban) {
        handleBanUnban(userToBanUnban.accountId, userToBanUnban.active);
      }
      setShowBanUnbanModal(false);
      setUserToBanUnban(null);
      setBanUnbanAction("");
    };

    const handleSubmitAccount = async (e) => {
      e.preventDefault();

      if (!newAccount.email || !/\S+@\S+\.\S+/.test(newAccount.email)) {
        setError(t("admin.invalidEmail"));
        setTimeout(() => setError(null), 5000);
        return;
      }
      if (!newAccount.password || newAccount.password.length < 8) {
        setError(t("admin.passwordTooShort"));
        setTimeout(() => setError(null), 5000);
        return;
      }
      if (
        !newAccount.phoneNumber ||
        !/^\+?[0-9]{9,14}$/.test(newAccount.phoneNumber)
      ) {
        setError(t("admin.invalidPhone"));
        setTimeout(() => setError(null), 5000);
        return;
      }
      if (!newAccount.fullName) {
        setError(t("admin.fullNameRequired"));
        setTimeout(() => setError(null), 5000);
        return;
      }
      if (!newAccount.branchId) {
        setError(t("admin.branchRequired"));
        setTimeout(() => setError(null), 5000);
        return;
      }

      try {
        const { role, ...accountData } = newAccount;
        accountData.branchId = Number(accountData.branchId);

        const response = await axios.post(
          `${API_BASE_URL}/api/accounts/create?role=${role}`,
          accountData,
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          }
        );

        setSuccessMessage(
          response.data.message || t("admin.accountCreateSuccess")
        );
        setShowAccountForm(false);
        setNewAccount({
          email: "",
          password: "",
          fullName: "",
          phoneNumber: "",
          branchId: "",
          role: "STAFF",
        });
        // Cập nhật danh sách người dùng sau khi tạo mới
        const newUser = response.data.account || {};
        setUsers([
          ...users,
          {
            accountId: newUser.accountId || Date.now(),
            fullName: newAccount.fullName,
            email: newAccount.email,
            phoneNumber: newAccount.phoneNumber,
            roleName: `ROLE_${role}`,
            branchName:
              branches.find((b) => b.branchId === Number(newAccount.branchId))
                ?.name || "",
            active: true,
          },
        ]);
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        let errorMessage = t("admin.accountCreateError");
        if (error.response) {
          const { data } = error.response;
          if (error.response.status === 400) {
            if (data.error) {
              errorMessage = data.error;
            } else if (data.errors) {
              errorMessage = Object.entries(data.errors)
                .map(([field, message]) => `${field}: ${message}`)
                .join(", ");
            } else if (data.message) {
              errorMessage = data.message;
            }
          } else if (error.response.status === 401) {
            errorMessage = t("admin.invalidToken");
          } else if (error.response.status === 403) {
            errorMessage = t("admin.noPermissionCreateAccount");
          } else {
            errorMessage = data.message || data.error || errorMessage;
          }
        } else if (error.request) {
          errorMessage = t("admin.networkError");
        } else {
          errorMessage = error.message;
        }
        setError(errorMessage);
        console.error("Error creating account:", error.response?.data);
        setTimeout(() => setError(null), 5000);
      }
    };

    const handleEditUser = (user) => {
      setShowEditAccountForm(true);
      setEditingUser(user);
      setNewAccount({
        email: user.email || "",
        password: "",
        fullName: user.fullName || "",
        phoneNumber: user.phoneNumber || "",
        branchId: user.branchId ? user.branchId.toString() : "",
        role: user.roleName.replace("ROLE_", ""),
      });
    };

    const handleSubmitEditAccount = async (e) => {
      e.preventDefault();

      if (!newAccount.branchId) {
        setError(t("admin.branchRequired"));
        setTimeout(() => setError(null), 5000);
        return;
      }
      if (!newAccount.role) {
        setError(t("admin.selectRole"));
        setTimeout(() => setError(null), 5000);
        return;
      }

      try {
        const payload = {
          branchId: parseInt(newAccount.branchId),
          role: newAccount.role,
        };

        const response = await axios.put(
          `${API_BASE_URL}/api/accounts/${editingUser.accountId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          }
        );

        setUsers(
          users.map((user) =>
            user.accountId === editingUser.accountId
              ? {
                  ...user,
                  branchId: parseInt(newAccount.branchId),
                  branchName:
                    branches.find(
                      (b) => b.branchId === parseInt(newAccount.branchId)
                    )?.name || "",
                  roleName: `ROLE_${newAccount.role}`,
                }
              : user
          )
        );

        setSuccessMessage(
          response.data.message || t("admin.accountUpdateSuccess")
        );
        setShowEditAccountForm(false);
        setNewAccount({
          email: "",
          password: "",
          fullName: "",
          phoneNumber: "",
          branchId: "",
          role: "STAFF",
        });
        setEditingUser(null);
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        let errorMessage = t("admin.accountUpdateError");
        if (error.response) {
          if (error.response.status === 403) {
            errorMessage = t("admin.noPermissionUpdateAccount");
          } else if (error.response.status === 400) {
            errorMessage =
              error.response.data.error ||
              error.response.data.message ||
              t("admin.invalidRequest");
          } else {
            errorMessage = error.response.data.message || error.message;
          }
        } else {
          errorMessage = error.message;
        }
        setError(errorMessage);
        console.error("Error updating account:", error);
        setTimeout(() => setError(null), 5000);
      }
    };

    const branchMap = branches.reduce(
      (map, branch) => {
        map[branch.branchId.toString()] = branch.name;
        return map;
      },
      { all: "all" }
    );

    const filteredUsers = (users || []).filter((user) => {
      if (user.roleName === "ADMIN") return false;

      const roleMatch =
        roleFilter === "all" ||
        (user.roleName &&
          user.roleName.replace("ROLE_", "").toLowerCase() ===
            roleFilter.toLowerCase());

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "active" && user.active) ||
        (statusFilter === "banned" && !user.active);

      const selectedBranchName = branchMap[branchFilter] || "all";
      const branchMatch =
        branchFilter === "all" ||
        (user.branchName && user.branchName === selectedBranchName) ||
        (!user.branchName && selectedBranchName === "all");

      const searchMatch =
        searchTerm === "" ||
        (user.fullName || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (user.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.phoneNumber || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      return roleMatch && statusMatch && branchMatch && searchMatch;
    });

    const indexOfLastItem = currentPage.users * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("admin.userManagement")}</h2>
          <div className="filter-actions">
            <div className="search-container">
              <input
                type="text"
                placeholder={t("admin.search")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">
                {t("admin.all")} {t("admin.role").toLowerCase()}
              </option>
              <option value="manager">{t("admin.admin")}</option>
              <option value="staff">{t("admin.staff")}</option>
              <option value="user">{t("admin.customer")}</option>
            </select>
            <select
              value={branchFilter}
              onChange={(e) => {
                setBranchFilter(e.target.value);
                console.log("Đã chọn chi nhánh (branchId):", e.target.value);
              }}
              className="filter-select"
              style={{ marginLeft: "10px" }}
            >
              <option value="all">
                {t("admin.all")} {t("admin.branch").toLowerCase()}
              </option>
              {branches.length > 0 ? (
                branches.map((branch) => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.name}
                  </option>
                ))
              ) : (
                <option value="all" disabled>
                  {t("admin.noData")}
                </option>
              )}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
              style={{ marginLeft: "10px" }}
            >
              <option value="all">
                {t("admin.all")} {t("admin.status").toLowerCase()}
              </option>
              <option value="active">{t("admin.active")}</option>
              <option value="banned">{t("admin.banned")}</option>
            </select>
            <button
              className="add-button"
              onClick={() => setShowAccountForm(true)}
            >
              {t("admin.addUser")}
            </button>
          </div>
        </div>
        {successMessage && (
          <div className="success-message">
            {t("admin.success")}: {successMessage}
          </div>
        )}
        {error && (
          <div className="error-message">
            {t("admin.error")}: {error}
          </div>
        )}
        {showAccountForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">{t("admin.addUser")}</h3>
                <button
                  className="close-button"
                  onClick={() => setShowAccountForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitAccount} className="form-grid">
                <div className="input-group">
                  <label className="input-label">{t("admin.userEmail")}</label>
                  <input
                    type="email"
                    value={newAccount.email}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, email: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.userPassword")}
                  </label>
                  <input
                    type="password"
                    value={newAccount.password}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, password: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.userFullName")}
                  </label>
                  <input
                    type="text"
                    value={newAccount.fullName}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, fullName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.userPhone")}</label>
                  <input
                    type="text"
                    value={newAccount.phoneNumber}
                    onChange={(e) =>
                      setNewAccount({
                        ...newAccount,
                        phoneNumber: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.userBranch")}</label>
                  <select
                    value={newAccount.branchId}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, branchId: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectBranch")}</option>
                    {branches.map((branch) => (
                      <option key={branch.branchId} value={branch.branchId}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.userRole")}</label>
                  <select
                    value={newAccount.role}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, role: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="STAFF">{t("admin.staff")}</option>
                    <option value="MANAGER">{t("admin.admin")}</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {t("admin.add")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAccountForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showEditAccountForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">{t("admin.editAccount")}</h3>
                <button
                  className="close-button"
                  onClick={() => setShowEditAccountForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitEditAccount} className="form-grid">
                <div className="input-group">
                  <label className="input-label">{t("admin.branch")}</label>
                  <select
                    value={newAccount.branchId}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, branchId: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectBranch")}</option>
                    {branches.map((branch) => (
                      <option key={branch.branchId} value={branch.branchId}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.userRole")}</label>
                  <select
                    value={newAccount.role}
                    onChange={(e) =>
                      setNewAccount({ ...newAccount, role: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="STAFF">{t("admin.userRoleStaff")}</option>
                    <option value="MANAGER">{t("admin.userRoleAdmin")}</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {t("admin.update")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditAccountForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showBanUnbanModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-content">
              <h3 className="admin-modal-title">
                {banUnbanAction === "ban"
                  ? t("admin.confirmBanUser")
                  : t("admin.confirmUnbanUser")}
              </h3>
              <p className="admin-modal-text">
                {banUnbanAction === "ban"
                  ? t("admin.confirmBanUser")
                  : t("admin.confirmUnbanUser")}{" "}
                "{userToBanUnban?.fullName}"?
              </p>
              <div className="admin-modal-actions">
                <button
                  onClick={handleConfirmBanUnban}
                  className="submit-button"
                >
                  {t("admin.confirm")}
                </button>
                <button
                  onClick={() => setShowBanUnbanModal(false)}
                  className="cancel-button"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.userFullName")}</th>
                <th>{t("admin.userEmail")}</th>
                <th>{t("admin.userPhone")}</th>
                <th>{t("admin.userRole")}</th>
                <th>{t("admin.userBranch")}</th>
                <th>{t("admin.userStatus")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.accountId}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>{user.phoneNumber}</td>
                  <td>{user.roleName.replace("ROLE_", "")}</td>
                  <td>{user.branchName || t("admin.noData")}</td>
                  <td>
                    <span
                      className={
                        user.active ? "status-active" : "status-banned"
                      }
                    >
                      {user.active
                        ? t("admin.userActive")
                        : t("admin.userBanned")}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-button"
                        onClick={() => handleEditUser(user)}
                      >
                        {t("admin.edit")}
                      </button>
                      <button
                        onClick={() =>
                          confirmBanUnban(user, user.active ? "ban" : "unban")
                        }
                        className={user.active ? "ban-button" : "unban-button"}
                      >
                        {user.active
                          ? t("admin.banUser")
                          : t("admin.unbanUser")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredUsers.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => paginate("users", currentPage.users - 1)}
              disabled={currentPage.users === 1}
            >
              {t("admin.previous")}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-button ${
                  currentPage.users === page ? "active" : ""
                }`}
                onClick={() => paginate("users", page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-button"
              onClick={() => paginate("users", currentPage.users + 1)}
              disabled={currentPage.users === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.total")}: {filteredUsers.length}{" "}
              {t("admin.user").toLowerCase()}
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderDiscountManagement = () => {
    return (
      <>
        <DiscountManagement />
      </>
    );
  };

  const renderNewsManagement = () => {
    return (
      <>
        <NewsManagement currentUser={currentUser} />
      </>
    );
  };

  const renderMembershipManagement = () => {
    return (
      <>
        <MembershipManagement />
      </>
    );
  };

  const renderRoomManagement = () => {
    const filterStatuses = [
      ...new Set(rooms.map((room) => room.status).filter((status) => status)),
    ];

    const handleAddRoom = () => {
      setShowRoomForm(true);
      setEditingRoom(null);
      setNewRoom({
        auditoriumId: "",
        branchId: "",
        name: "",
        capacity: "",
        equipment: "",
        status: "",
      });
    };

    const handleEditRoom = (room) => {
      setShowRoomForm(true);
      setEditingRoom(room);
      setNewRoom({
        auditoriumId: room.auditoriumId,
        branchId: room.branchId,
        name: room.name,
        capacity: room.capacity,
        equipment: room.equipment,
        status: room.status || "",
      });
    };

    const handleDeleteRoom = async (id) => {
      try {
        await axios.delete(`${API_BASE_URL}/api/auditoriums/${id}`, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        setRooms(rooms.filter((room) => room.auditoriumId !== id));
        setSuccessMessage(t("admin.roomDeleted"));
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        setError(
          error.response
            ? error.response.data.message
            : t("admin.roomDeleteError")
        );
        console.error("Error deleting room:", error);
      }
      setShowRoomDeleteModal(false);
      setRoomToDelete(null);
    };

    const confirmDeleteRoom = (room) => {
      setRoomToDelete(room);
      setShowRoomDeleteModal(true);
    };

    const handleSubmitRoom = async (e) => {
      e.preventDefault();
      const payload = {
        branch: { branchId: parseInt(newRoom.branchId) },
        name: newRoom.name,
        capacity: parseInt(newRoom.capacity),
        equipment: newRoom.equipment,
        status: newRoom.status,
      };
      try {
        if (editingRoom) {
          const response = await axios.put(
            `${API_BASE_URL}/api/auditoriums/${editingRoom.auditoriumId}`,
            payload,
            { headers: { Authorization: `Bearer ${currentUser.token}` } }
          );
          setRooms(
            rooms.map((room) =>
              room.auditoriumId === editingRoom.auditoriumId
                ? response.data
                : room
            )
          );
          setSuccessMessage(t("admin.roomUpdated"));
        } else {
          const response = await axios.post(
            `${API_BASE_URL}/api/auditoriums`,
            payload,
            {
              headers: { Authorization: `Bearer ${currentUser.token}` },
            }
          );
          setRooms([...rooms, response.data]);
          setSuccessMessage(t("admin.roomCreated"));
        }
        setShowRoomForm(false);
        setNewRoom({
          auditoriumId: "",
          branchId: "",
          name: "",
          capacity: "",
          equipment: "",
          status: "",
        });
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        setError(
          error.response
            ? error.response.data.message
            : t("admin.roomCreateError")
        );
        console.error("Error saving room:", error);
      }
    };

    const filteredRooms = rooms.filter(
      (room) =>
        (locationFilter === "all" ||
          !locationFilter ||
          room.branchId.toString() === locationFilter.toString()) &&
        (statusFilter === "all" ||
          !statusFilter ||
          room.status === statusFilter)
    );
    const indexOfLastItem = currentPage.rooms * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentRooms = filteredRooms.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredRooms.length / itemsPerPage);

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("admin.roomManagement")}</h2>
          <div className="filter-actions">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.allBranches")}</option>
              {branches.map((branch) => (
                <option key={branch.branchId} value={branch.branchId}>
                  {branch.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.allStatuses")}</option>
              {filterStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button onClick={handleAddRoom} className="add-button">
              {t("admin.addRoom")}
            </button>
          </div>
        </div>

        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}
        {error && <div className="error-message">{error}</div>}

        {showRoomForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">
                  {editingRoom ? t("admin.editRoom") : t("admin.addRoom")}
                </h3>
                <button
                  className="close-button"
                  onClick={() => setShowRoomForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitRoom} className="form-grid">
                <div className="input-group">
                  <label className="input-label">{t("admin.roomName")}</label>
                  <input
                    type="text"
                    value={newRoom.name}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, name: e.target.value })
                    }
                    className="input-field"
                    placeholder={t("admin.enterRoomName")}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.branch")}</label>
                  <select
                    value={newRoom.branchId}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, branchId: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectBranch")}</option>
                    {branches.map((branch) => (
                      <option key={branch.branchId} value={branch.branchId}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.roomCapacity")}
                  </label>
                  <input
                    type="number"
                    value={newRoom.capacity}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, capacity: e.target.value })
                    }
                    className="input-field"
                    placeholder={t("admin.enterRoomCapacity")}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.roomEquipment")}
                  </label>
                  <input
                    type="text"
                    value={newRoom.equipment}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, equipment: e.target.value })
                    }
                    className="input-field"
                    placeholder={t("admin.enterRoomEquipment")}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.roomStatus")}</label>
                  <select
                    value={newRoom.status}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, status: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectRoomStatus")}</option>
                    <option value="Active">{t("admin.roomActive")}</option>
                    <option value="Maintenance">
                      {t("admin.roomMaintenance")}
                    </option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {editingRoom ? t("admin.update") : t("admin.add")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRoomForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showRoomDeleteModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-content">
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">
                  {t("admin.confirmDeleteRoom")}
                </h3>
              </div>
              <div className="admin-modal-body">
                <p className="admin-modal-text">
                  {t("admin.confirmDeleteRoom")} "{roomToDelete.name}"?
                </p>
              </div>
              <div className="admin-modal-actions">
                <button
                  onClick={() => handleDeleteRoom(roomToDelete.auditoriumId)}
                  className="delete-button"
                >
                  {t("admin.delete")}
                </button>
                <button
                  onClick={() => setShowRoomDeleteModal(false)}
                  className="cancel-button"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.roomName")}</th>
                <th>{t("admin.branch")}</th>
                <th>{t("admin.roomCapacity")}</th>
                <th>{t("admin.roomEquipment")}</th>
                <th>{t("admin.roomStatus")}</th>
                <th>{t("admin.createdAt")}</th>
                <th>{t("admin.updatedAt")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {currentRooms.map((room) => (
                <tr key={room.auditoriumId}>
                  <td>{room.name}</td>
                  <td>
                    {branches.find((b) => b.branchId === room.branchId)?.name ||
                      t("admin.unknownBranch")}
                  </td>
                  <td>{room.capacity}</td>
                  <td>{room.equipment}</td>
                  <td>
                    <span
                      className={
                        room.status === "Active"
                          ? "status-active"
                          : "status-maintenance"
                      }
                    >
                      {room.status === "Active"
                        ? t("admin.roomActive")
                        : t("admin.roomMaintenance")}
                    </span>
                  </td>
                  <td>
                    {room.createdAt
                      ? new Date(room.createdAt).toLocaleString("vi-VN")
                      : "N/A"}
                  </td>
                  <td>
                    {room.updatedAt
                      ? new Date(room.updatedAt).toLocaleString("vi-VN")
                      : "N/A"}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEditRoom(room)}
                        className="edit-button"
                      >
                        {t("admin.edit")}
                      </button>
                      <button
                        onClick={() => confirmDeleteRoom(room)}
                        className="delete-button"
                      >
                        {t("admin.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredRooms.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => paginate("rooms", currentPage.rooms - 1)}
              disabled={currentPage.rooms === 1}
            >
              {t("admin.previous")}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-button ${
                  currentPage.rooms === page ? "active" : ""
                }`}
                onClick={() => paginate("rooms", page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-button"
              onClick={() => paginate("rooms", currentPage.rooms + 1)}
              disabled={currentPage.rooms === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.totalRooms")}: {filteredRooms.length}
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderScreeningPeriodManagement = () => {
    const handleAddScreeningPeriod = () => {
      setShowScreeningPeriodForm(true);
      setEditingScreeningPeriod(null);
      setNewScreeningPeriod({
        movieId: "",
        branchId: "",
        startDate: "",
        endDate: "",
      });
      setSuccessMessage(null);
    };

    const handleEditScreeningPeriod = (screeningPeriod) => {
      if (
        !screeningPeriod ||
        screeningPeriod.movieId === undefined ||
        screeningPeriod.branchId === undefined ||
        !screeningPeriod.startDate ||
        !screeningPeriod.endDate
      ) {
        console.error("Dữ liệu lịch chiếu không hợp lệ:", screeningPeriod);
        setError(t("admin.screeningPeriodInvalidData"));
        setTimeout(() => setError(null), 3000);
        return;
      }

      setShowScreeningPeriodForm(true);
      setEditingScreeningPeriod(screeningPeriod);
      setNewScreeningPeriod({
        movieId: screeningPeriod.movieId.toString(),
        branchId: screeningPeriod.branchId.toString(),
        startDate: screeningPeriod.startDate,
        endDate: screeningPeriod.endDate,
      });
      setSuccessMessage(null);
    };

    const handleDeleteScreeningPeriod = async (id) => {
      try {
        const response = await axios.delete(
          `${API_BASE_URL}/api/screening-periods/${id}`,
          {
            headers: { Authorization: `Bearer ${currentUser.token}` },
            withCredentials: true,
          }
        );
        if (response.status === 204) {
          setScreeningPeriods(
            screeningPeriods.filter((sp) => sp.periodId !== id)
          );
          setSuccessMessage(t("admin.screeningPeriodDeleted"));
          setTimeout(() => setSuccessMessage(null), 3000);
        } else if (response.status === 404) {
          throw new Error("Lịch chiếu không tồn tại.");
        } else {
          throw new Error(
            `Xóa không thành công, mã trạng thái: ${response.status}`
          );
        }
      } catch (err) {
        console.error(
          "Lỗi khi xóa lịch chiếu:",
          err.response?.data || err.message
        );
        setError(
          `${t("admin.screeningPeriodDeleteError")}: ${
            err.message === "Network Error"
              ? t("admin.networkError")
              : err.response?.data?.message || err.message
          }`
        );
        setTimeout(() => setError(null), 3000);
      }
      setShowScreeningPeriodDeleteModal(false);
      setScreeningPeriodToDelete(null);
    };

    const confirmDeleteScreeningPeriod = (screeningPeriod) => {
      setScreeningPeriodToDelete(screeningPeriod);
      setShowScreeningPeriodDeleteModal(true);
    };

    const handleSubmitScreeningPeriod = async (e) => {
      e.preventDefault();

      if (
        new Date(newScreeningPeriod.startDate) >
        new Date(newScreeningPeriod.endDate)
      ) {
        setError(t("admin.screeningPeriodDateError"));
        setTimeout(() => setError(null), 3000);
        return;
      }

      const movieId = parseInt(newScreeningPeriod.movieId);
      const branchId = parseInt(newScreeningPeriod.branchId);

      if (
        isNaN(movieId) ||
        isNaN(branchId) ||
        !branches.some((b) => b.branchId === branchId) ||
        !movies.some((m) => m.movieId === movieId)
      ) {
        setError(t("admin.screeningPeriodInvalidSelection"));
        setTimeout(() => setError(null), 3000);
        return;
      }

      const payload = {
        movie: { movieId },
        branch: { branchId },
        startDate: newScreeningPeriod.startDate,
        endDate: newScreeningPeriod.endDate,
      };

      try {
        if (editingScreeningPeriod) {
          const response = await axios.put(
            `${API_BASE_URL}/api/screening-periods/${editingScreeningPeriod.periodId}`,
            payload,
            {
              headers: { Authorization: `Bearer ${currentUser.token}` },
              withCredentials: true,
            }
          );
          const updatedPeriod = {
            ...response.data,
            movieTitle:
              movies.find((m) => m.movieId === movieId)?.title ||
              t("admin.unknown"),
            branchName:
              branches.find((b) => b.branchId === branchId)?.name ||
              t("admin.unknown"),
          };
          setScreeningPeriods((prev) =>
            prev.map((sp) =>
              sp.periodId === updatedPeriod.periodId ? updatedPeriod : sp
            )
          );
          setSuccessMessage(t("admin.screeningPeriodUpdated"));
        } else {
          const response = await axios.post(
            `${API_BASE_URL}/api/screening-periods`,
            payload,
            {
              headers: { Authorization: `Bearer ${currentUser.token}` },
              withCredentials: true,
            }
          );
          const addedPeriod = {
            ...response.data,
            movieTitle:
              movies.find((m) => m.movieId === movieId)?.title ||
              t("admin.unknown"),
            branchName:
              branches.find((b) => b.branchId === branchId)?.name ||
              t("admin.unknown"),
          };
          setScreeningPeriods((prev) => [...prev, addedPeriod]);
          setSuccessMessage(t("admin.screeningPeriodCreated"));
        }

        setShowScreeningPeriodForm(false);
        setNewScreeningPeriod({
          movieId: "",
          branchId: "",
          startDate: "",
          endDate: "",
        });
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
        console.error(
          "Lỗi khi lưu lịch chiếu:",
          err.response ? err.response.data : err.message
        );
        setError(
          `${t("admin.screeningPeriodSaveError")}: ${
            err.response?.data?.message || err.message
          }`
        );
        setTimeout(() => setError(null), 3000);
      }
    };

    const filteredScreeningPeriods =
      branchFilter === "all"
        ? screeningPeriods
        : screeningPeriods.filter(
            (sp) => sp.branchId.toString() === branchFilter
          );
    const indexOfLastItem = currentPage.screeningPeriods * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentScreeningPeriods = filteredScreeningPeriods.slice(
      indexOfFirstItem,
      indexOfLastItem
    );
    const totalPages = Math.ceil(
      filteredScreeningPeriods.length / itemsPerPage
    );

    if (loading) return <div>{t("admin.loadingData")}</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">
            {t("admin.screeningPeriodManagement")}
          </h2>
          <div className="filter-actions">
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.allBranches")}</option>
              {branches.length > 0 ? (
                branches.map((branch) => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.name}
                  </option>
                ))
              ) : (
                <option value="all" disabled>
                  {t("admin.noBranches")}
                </option>
              )}
            </select>
            <button onClick={handleAddScreeningPeriod} className="add-button">
              {t("admin.addScreeningPeriod")}
            </button>
          </div>
        </div>
        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}
        {showScreeningPeriodForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">
                  {editingScreeningPeriod
                    ? t("admin.editScreeningPeriod")
                    : t("admin.addScreeningPeriod")}
                </h3>
                <button
                  className="close-button"
                  onClick={() => setShowScreeningPeriodForm(false)}
                >
                  ×
                </button>
              </div>
              <form
                onSubmit={handleSubmitScreeningPeriod}
                className="form-grid"
              >
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.screeningPeriodMovie")}
                  </label>
                  <select
                    value={newScreeningPeriod.movieId}
                    onChange={(e) =>
                      setNewScreeningPeriod({
                        ...newScreeningPeriod,
                        movieId: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectMovie")}</option>
                    {movies.length > 0 ? (
                      movies.map((movie) => (
                        <option key={movie.movieId} value={movie.movieId}>
                          {movie.title}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t("admin.noMoviesAvailable")}
                      </option>
                    )}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.screeningPeriodBranch")}
                  </label>
                  <select
                    value={newScreeningPeriod.branchId}
                    onChange={(e) =>
                      setNewScreeningPeriod({
                        ...newScreeningPeriod,
                        branchId: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">{t("admin.selectBranch")}</option>
                    {branches.length > 0 ? (
                      branches.map((branch) => (
                        <option key={branch.branchId} value={branch.branchId}>
                          {branch.name}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t("admin.noBranchesAvailable")}
                      </option>
                    )}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.screeningPeriodStartDate")}
                  </label>
                  <input
                    type="date"
                    value={newScreeningPeriod.startDate || ""}
                    onChange={(e) =>
                      setNewScreeningPeriod({
                        ...newScreeningPeriod,
                        startDate: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.screeningPeriodEndDate")}
                  </label>
                  <input
                    type="date"
                    value={newScreeningPeriod.endDate || ""}
                    onChange={(e) =>
                      setNewScreeningPeriod({
                        ...newScreeningPeriod,
                        endDate: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                    min={
                      newScreeningPeriod.startDate ||
                      new Date().toISOString().split("T")[0]
                    }
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {editingScreeningPeriod
                      ? t("admin.update")
                      : t("admin.add")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowScreeningPeriodForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showScreeningPeriodDeleteModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-content">
              <h3 className="admin-modal-title">
                {t("admin.confirmDeleteScreeningPeriod")}
              </h3>
              <p className="admin-modal-text">
                {t("admin.confirmDeleteScreeningPeriod")}{" "}
                {t("admin.screeningPeriodMovie")} "
                {screeningPeriodToDelete.movieTitle || t("admin.unknown")}"{" "}
                {t("admin.screeningPeriodBranch")} "
                {screeningPeriodToDelete.branchName || t("admin.unknown")}"?
              </p>
              <div className="admin-modal-actions">
                <button
                  onClick={() =>
                    handleDeleteScreeningPeriod(
                      screeningPeriodToDelete.periodId
                    )
                  }
                  className="submit-button"
                >
                  {t("admin.confirm")}
                </button>
                <button
                  onClick={() => setShowScreeningPeriodDeleteModal(false)}
                  className="cancel-button"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.screeningPeriodMovie")}</th>
                <th>{t("admin.screeningPeriodBranch")}</th>
                <th>{t("admin.screeningPeriodStartDate")}</th>
                <th>{t("admin.screeningPeriodEndDate")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {currentScreeningPeriods
                .slice()
                .reverse()
                .map((sp) => (
                  <tr key={sp.periodId}>
                    <td>{sp.movieTitle || t("admin.unknown")}</td>
                    <td>{sp.branchName || t("admin.unknown")}</td>
                    <td>{sp.startDate}</td>
                    <td>{sp.endDate}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEditScreeningPeriod(sp)}
                          className="edit-button"
                        >
                          {t("admin.edit")}
                        </button>
                        <button
                          onClick={() => confirmDeleteScreeningPeriod(sp)}
                          className="delete-button"
                        >
                          {t("admin.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {filteredScreeningPeriods.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() =>
                paginate("screeningPeriods", currentPage.screeningPeriods - 1)
              }
              disabled={currentPage.screeningPeriods === 1}
            >
              {t("admin.previous")}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-button ${
                  currentPage.screeningPeriods === page ? "active" : ""
                }`}
                onClick={() => paginate("screeningPeriods", page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-button"
              onClick={() =>
                paginate("screeningPeriods", currentPage.screeningPeriods + 1)
              }
              disabled={currentPage.screeningPeriods === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.totalScreeningPeriods")}:{" "}
              {filteredScreeningPeriods.length}
            </span>
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const movie = movies.find(
      (m) => m.movieId === parseInt(newShowtime.movieId)
    );
    if (movie && newShowtime.time) {
      const calculatedEndTime = calculateEndTime(
        newShowtime.time,
        movie.duration
      );
      setNewShowtime((prev) => ({ ...prev, endTime: calculatedEndTime }));
    }
  }, [newShowtime.time, newShowtime.movieId]);

  const calculateEndTime = (startTime, duration) => {
    if (!startTime || isNaN(duration)) return "";
    const [hours, minutes] = startTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + duration + 15;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, "0")}:${endMinutes
      .toString()
      .padStart(2, "0")}`;
  };

  const renderShowtimeManagement = () => {
    // Lọc phim theo chi nhánh được chọn (cho form thêm/sửa)
    const filteredMovies = movies.filter((movie) => {
      if (!newShowtime.branchId) return false;
      return screeningPeriods.some(
        (period) =>
          period.branchId === parseInt(newShowtime.branchId) &&
          period.movieId === movie.movieId
      );
    });

    // Lọc phòng theo chi nhánh được chọn
    const filteredRooms = rooms.filter(
      (room) =>
        !newShowtime.branchId ||
        room.branchId === parseInt(newShowtime.branchId)
    );

    // Lọc lịch chiếu theo chi nhánh và phim
    const filteredScreeningPeriods = screeningPeriods.filter(
      (period) =>
        period.branchId === parseInt(newShowtime.branchId) &&
        (!newShowtime.movieId ||
          period.movieId === parseInt(newShowtime.movieId))
    );

    // Lọc suất chiếu theo bộ lọc
    const filteredShowtimes = showtimes.filter((showtime) => {
      const showDate = showtime.showDateTime.split("T")[0];
      const dateMatch =
        !showtimeFilters.date || showDate === showtimeFilters.date;
      const movieMatch =
        !showtimeFilters.movieId ||
        showtime.movieId === parseInt(showtimeFilters.movieId);
      const branchMatch =
        showtimeFilters.branchId === "all" ||
        showtime.branchId === parseInt(showtimeFilters.branchId);
      const statusMatch =
        showtimeFilters.status === "all" ||
        showtime.status === showtimeFilters.status;
      return dateMatch && movieMatch && branchMatch && statusMatch;
    });

    const indexOfLastItem = currentPage.showtimes * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentShowtimes = filteredShowtimes.slice(
      indexOfFirstItem,
      indexOfLastItem
    );
    const totalPages = Math.ceil(filteredShowtimes.length / itemsPerPage);

    // Validate dữ liệu suất chiếu
    const validateShowtime = () => {
      if (!newShowtime.branchId) return t("admin.branchRequired");
      if (!newShowtime.movieId) return t("admin.selectMovie");
      if (!newShowtime.periodId) return t("admin.showtimeScreeningPeriod");
      if (!newShowtime.auditoriumId) return t("admin.showtimeRoom");
      if (!newShowtime.date) return t("admin.showtimeDate");
      if (!newShowtime.time) return t("admin.showtimeTime");

      const selectedPeriod = filteredScreeningPeriods.find(
        (period) => period.periodId === parseInt(newShowtime.periodId)
      );
      if (!selectedPeriod) return t("admin.showtimeInvalidSelection");

      const selectedDate = new Date(newShowtime.date);
      const startDate = new Date(selectedPeriod.startDate);
      const endDate = new Date(selectedPeriod.endDate);

      if (selectedDate < startDate || selectedDate > endDate) {
        return t("admin.showtimeDateRangeError", {
          startDate: selectedPeriod.startDate,
          endDate: selectedPeriod.endDate,
        });
      }

      const showDateTime = new Date(
        `${newShowtime.date}T${newShowtime.time}:00`
      );
      if (isNaN(showDateTime.getTime())) {
        return t("admin.showtimeInvalidTime");
      }

      // Kiểm tra xung đột suất chiếu
      const conflict = showtimes.some(
        (st) =>
          st.auditoriumId === parseInt(newShowtime.auditoriumId) &&
          st.showDateTime === `${newShowtime.date}T${newShowtime.time}:00` &&
          (!editingShowtime || st.showtimeId !== editingShowtime.showtimeId)
      );
      if (conflict) {
        return t("admin.showtimeOverlapError");
      }

      return null;
    };

    const handleAddShowtime = () => {
      setShowShowtimeForm(true);
      setEditingShowtime(null);
      setNewShowtime({
        branchId: "",
        movieId: "",
        periodId: "",
        auditoriumId: "",
        date: "",
        time: "",
      });
      setError(null);
      setSuccessMessage(null);
    };

    const handleEditShowtime = (showtime) => {
      const dateObj = new Date(showtime.showDateTime);
      const branch = branches.find((b) => b.name === showtime.branchName);
      const branchId = branch ? branch.branchId.toString() : "";
      const movie = movies.find((m) => m.title === showtime.movieTitle);
      const movieId = movie ? movie.movieId.toString() : "";
      const period = screeningPeriods.find(
        (p) => p.movieId === movie?.movieId && p.branchId === branch?.branchId
      );
      const periodId = period ? period.periodId.toString() : "";
      const auditorium = rooms.find((r) => r.name === showtime.auditoriumName);
      const auditoriumId = auditorium ? auditorium.auditoriumId.toString() : "";

      setShowShowtimeForm(true);
      setEditingShowtime(showtime);
      setNewShowtime({
        branchId,
        movieId,
        periodId,
        auditoriumId,
        date: dateObj.toISOString().split("T")[0],
        time: dateObj.toTimeString().slice(0, 5),
      });
      setError(null);
      setSuccessMessage(null);
    };

    const handleDeleteShowtime = async (id) => {
      try {
        await axios.delete(`${API_BASE_URL}/api/showtimes/${id}`, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        setShowtimes(showtimes.filter((st) => st.showtimeId !== id));
        setSuccessMessage(t("admin.showtimeDeleted"));
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        const errorMessage =
          error.response?.data?.message || t("admin.showtimeDeleteError");
        setError(errorMessage);
        setTimeout(() => setError(null), 5000);
      }
      setShowShowtimeDeleteModal(false);
      setShowtimeToDelete(null);
    };

    const confirmDeleteShowtime = (showtime) => {
      setShowtimeToDelete(showtime);
      setShowShowtimeDeleteModal(true);
    };

    const handleSubmitShowtime = async (e) => {
      e.preventDefault();

      if (!currentUser?.token) {
        setError(t("admin.showtimeSessionExpired"));
        setTimeout(() => setError(null), 5000);
        navigate("/login");
        return;
      }

      // Validate dữ liệu
      const validationError = validateShowtime();
      if (validationError) {
        setError(validationError);
        setTimeout(() => setError(null), 5000);
        return;
      }

      // Chỉ kiểm tra trùng khi tạo mới
      if (!editingShowtime) {
        const newStart = new Date(`${newShowtime.date}T${newShowtime.time}`);
        const movie = movies.find(
          (m) => m.movieId === parseInt(newShowtime.movieId)
        );
        if (!movie) {
          setError(t("admin.showtimeNoValidMovie"));
          setTimeout(() => setError(null), 5000);
          return;
        }

        const newEnd = new Date(
          newStart.getTime() + (movie.duration + 15) * 60000
        );

        const isOverlapping = showtimes.some((s) => {
          const sDate = s.showDateTime.split("T")[0];
          return (
            s.auditoriumId === parseInt(newShowtime.auditoriumId) &&
            sDate === newShowtime.date &&
            s.endTime &&
            s.showDateTime &&
            newStart < new Date(s.endTime) &&
            newEnd > new Date(s.showDateTime)
          );
        });

        if (isOverlapping) {
          setError(t("admin.showtimeConflictError"));
          setTimeout(() => setError(null), 5000);
          return;
        }
      }

      // Chuẩn bị payload
      const payload = {
        movieId: parseInt(newShowtime.movieId),
        branchId: parseInt(newShowtime.branchId),
        auditoriumId: parseInt(newShowtime.auditoriumId),
        periodId: parseInt(newShowtime.periodId),
        showDateTime: `${newShowtime.date}T${newShowtime.time}:00`,
      };

      console.log("Payload gửi đi:", payload);

      try {
        if (editingShowtime) {
          const response = await axios.put(
            `${API_BASE_URL}/api/showtimes/${editingShowtime.showtimeId}`,
            payload,
            { headers: { Authorization: `Bearer ${currentUser.token}` } }
          );
          console.log("Phản hồi từ API (PUT):", response.data);
          setShowtimes(
            showtimes.map((st) =>
              st.showtimeId === editingShowtime.showtimeId
                ? { ...st, ...response.data }
                : st
            )
          );
          setSuccessMessage(t("admin.showtimeUpdated"));
        } else {
          const response = await axios.post(
            `${API_BASE_URL}/api/showtimes`,
            payload,
            { headers: { Authorization: `Bearer ${currentUser.token}` } }
          );
          console.log("Phản hồi từ API (POST):", response.data);
          setShowtimes([...showtimes, response.data]);
          setSuccessMessage(t("admin.showtimeCreated"));
        }

        setShowShowtimeForm(false);
        setNewShowtime({
          branchId: "",
          movieId: "",
          periodId: "",
          auditoriumId: "",
          date: "",
          time: "",
          status: t("admin.showtimeShowing"),
        });
        setEditingShowtime(null);
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        const errorMessage = error.response
          ? `Lỗi API: ${error.response.status} - ${
              error.response.data?.message || error.response.statusText
            }`
          : `Lỗi kết nối: ${error.message}`;
        console.error("Chi tiết lỗi:", error);
        setError(errorMessage);
        setTimeout(() => setError(null), 5000);
      }
    };

    if (loading) return <div>{t("admin.loadingData")}</div>;

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("admin.showtimeManagement")}</h2>
          <div className="filter-actions">
            <select
              value={showtimeFilters.branchId}
              onChange={(e) =>
                setShowtimeFilters({
                  ...showtimeFilters,
                  branchId: e.target.value,
                })
              }
              className="filter-select"
            >
              <option value="all">{t("admin.allBranches")}</option>
              {branches.length > 0 ? (
                branches.map((branch) => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.name}
                  </option>
                ))
              ) : (
                <option value="all" disabled>
                  {t("admin.noBranches")}
                </option>
              )}
            </select>

            {/* Phim */}
            <select
              value={showtimeFilters.movieId}
              onChange={(e) =>
                setShowtimeFilters({
                  ...showtimeFilters,
                  movieId: e.target.value,
                })
              }
              className="filter-select"
            >
              <option value="">{t("admin.showtimeAllMovies")}</option>
              {movies.map((movie) => (
                <option key={movie.movieId} value={movie.movieId}>
                  {movie.title}
                </option>
              ))}
            </select>

            {/* Ngày */}
            <input
              type="date"
              value={showtimeFilters.date}
              onChange={(e) =>
                setShowtimeFilters({ ...showtimeFilters, date: e.target.value })
              }
              className="filter-select"
            />

            {/* Trạng thái */}
            <select
              value={showtimeFilters.status}
              onChange={(e) =>
                setShowtimeFilters({
                  ...showtimeFilters,
                  status: e.target.value,
                })
              }
              className="filter-select"
            >
              <option value="all">{t("admin.showtimeAllStatuses")}</option>
              <option value="Đang chiếu">{t("admin.showtimeShowing")}</option>
              <option value="Đã chiếu">{t("admin.showtimeShown")}</option>
            </select>

            <button onClick={handleAddShowtime} className="add-button">
              {t("admin.addShowtime")}
            </button>
          </div>
        </div>
        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}
        {error && <div className="error-message">{error}</div>}
        {showShowtimeForm && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">
                  {editingShowtime
                    ? t("admin.editShowtime")
                    : t("admin.addShowtime")}
                </h3>
                <button
                  className="close-button"
                  onClick={() => setShowShowtimeForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitShowtime} className="form-grid">
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeBranch")}
                  </label>
                  <select
                    value={newShowtime.branchId}
                    onChange={(e) => {
                      setNewShowtime({
                        ...newShowtime,
                        branchId: e.target.value,
                        movieId: "",
                        periodId: "",
                        auditoriumId: "",
                        date: "",
                        time: "",
                        status: t("admin.showtimeShowing"),
                      });
                    }}
                    className="input-field"
                    required
                    disabled={editingShowtime}
                  >
                    <option value="">{t("admin.selectBranch")}</option>
                    {branches.map((branch) => (
                      <option key={branch.branchId} value={branch.branchId}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeMovie")}
                  </label>
                  <select
                    value={newShowtime.movieId}
                    onChange={(e) => {
                      setNewShowtime({
                        ...newShowtime,
                        movieId: e.target.value,
                        periodId: "",
                        auditoriumId: "",
                        date: "",
                        time: "",
                      });
                    }}
                    className="input-field"
                    required
                    disabled={editingShowtime || !newShowtime.branchId}
                  >
                    <option value="">{t("admin.selectMovie")}</option>
                    {filteredMovies.length > 0 ? (
                      filteredMovies.map((movie) => (
                        <option key={movie.movieId} value={movie.movieId}>
                          {movie.title}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t("admin.showtimeNoMoviesAtBranch")}
                      </option>
                    )}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeScreeningPeriod")}
                  </label>
                  <select
                    value={newShowtime.periodId}
                    onChange={(e) => {
                      setNewShowtime({
                        ...newShowtime,
                        periodId: e.target.value,
                        auditoriumId: "",
                        date: "",
                        time: "",
                      });
                    }}
                    className="input-field"
                    required
                    disabled={editingShowtime || !newShowtime.movieId}
                  >
                    <option value="">
                      {t("admin.showtimeScreeningPeriod")}
                    </option>
                    {filteredScreeningPeriods.length > 0 ? (
                      filteredScreeningPeriods.map((period) => (
                        <option key={period.periodId} value={period.periodId}>
                          {`${period.startDate} - ${period.endDate}`}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t("admin.showtimeNoScreeningPeriods")}
                      </option>
                    )}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeRoom")}
                  </label>
                  <select
                    value={newShowtime.auditoriumId}
                    onChange={(e) =>
                      setNewShowtime({
                        ...newShowtime,
                        auditoriumId: e.target.value,
                      })
                    }
                    className="input-field"
                    required
                    disabled={!newShowtime.periodId}
                  >
                    <option value="">{t("admin.showtimeRoom")}</option>
                    {filteredRooms.length > 0 ? (
                      filteredRooms.map((room) => (
                        <option
                          key={room.auditoriumId}
                          value={room.auditoriumId}
                        >
                          {room.name}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t("admin.showtimeNoRooms")}
                      </option>
                    )}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeDate")}
                  </label>
                  <input
                    type="date"
                    value={newShowtime.date}
                    onChange={(e) =>
                      setNewShowtime({ ...newShowtime, date: e.target.value })
                    }
                    className="input-field"
                    required
                    min={
                      filteredScreeningPeriods.find(
                        (p) => p.periodId === parseInt(newShowtime.periodId)
                      )?.startDate
                    }
                    max={
                      filteredScreeningPeriods.find(
                        (p) => p.periodId === parseInt(newShowtime.periodId)
                      )?.endDate
                    }
                    disabled={!newShowtime.periodId}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeTime")}
                  </label>
                  <input
                    type="time"
                    value={newShowtime.time}
                    onChange={(e) =>
                      setNewShowtime({ ...newShowtime, time: e.target.value })
                    }
                    className="input-field"
                    required
                    disabled={!newShowtime.date}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.showtimeAutoCalculate")}
                  </label>
                  <input
                    type="text"
                    value={newShowtime.endTime}
                    readOnly
                    className="input-field"
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {editingShowtime ? t("admin.update") : t("admin.add")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShowtimeForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showShowtimeDeleteModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-content">
              <h3 className="admin-modal-title">
                {t("admin.confirmDeleteShowtime")}
              </h3>
              <p className="admin-modal-text">
                {t("admin.confirmDeleteShowtime")} {t("admin.showtimeMovie")} "
                {showtimeToDelete?.movieTitle}" {t("admin.showtimeBranch")} "
                {showtimeToDelete?.branchName}" {t("admin.showtimeDate")} "
                {showtimeToDelete?.showDateTime}"?
              </p>
              <div className="admin-modal-actions">
                <button
                  onClick={() =>
                    handleDeleteShowtime(showtimeToDelete.showtimeId)
                  }
                  className="submit-button"
                >
                  {t("admin.confirm")}
                </button>
                <button
                  onClick={() => setShowShowtimeDeleteModal(false)}
                  className="cancel-button"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.showtimeMovie")}</th>
                <th>{t("admin.showtimeBranch")}</th>
                <th>{t("admin.showtimeRoom")}</th>
                <th>{t("admin.showtimeDate")}</th>
                <th>{t("admin.showtimeTime")}</th>
                <th>{t("admin.showtimeEndTime")}</th>
                <th>{t("admin.showtimeStatus")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {/*Render showtime*/}
              {currentShowtimes
                .slice()
                .reverse()
                .map((showtime) => {
                  const [date, time] = showtime.showDateTime.split("T");
                  const endTime = showtime.endTime
                    ? showtime.endTime.split("T")[1].slice(0, 5)
                    : "—";
                  return (
                    <tr key={showtime.showtimeId}>
                      <td>{showtime.movieTitle}</td>
                      <td>{showtime.branchName}</td>
                      <td>{showtime.auditoriumName}</td>
                      <td>{date}</td>
                      <td>{time.slice(0, 5)}</td>
                      <td>{endTime}</td>
                      <td>
                        <span
                          className={
                            showtime.status === "Đang chiếu"
                              ? "status-active"
                              : "status-inactive"
                          }
                        >
                          {showtime.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleEditShowtime(showtime)}
                            className="edit-button"
                          >
                            {t("admin.edit")}
                          </button>
                          <button
                            onClick={() => confirmDeleteShowtime(showtime)}
                            className="delete-button"
                          >
                            {t("admin.delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        {filteredShowtimes.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => paginate("showtimes", currentPage.showtimes - 1)}
              disabled={currentPage.showtimes === 1}
            >
              {t("admin.previous")}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-button ${
                  currentPage.showtimes === page ? "active" : ""
                }`}
                onClick={() => paginate("showtimes", page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-button"
              onClick={() => paginate("showtimes", currentPage.showtimes + 1)}
              disabled={currentPage.showtimes === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.totalShowtimes")}: {filteredShowtimes.length}
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderSeatManagement = () => {
    const handleEditSeat = (seat) => {
      setShowSeatForm(true);
      setEditingSeat(seat);
    };

    const handleSubmitSeat = async (e) => {
      e.preventDefault();
      if (!editingSeat) return;

      try {
        const response = await axios.put(
          `${API_BASE_URL}/api/seats/${editingSeat.seatId}/availability`,
          editingSeat.isAvailable,
          {
            headers: {
              Authorization: `Bearer ${currentUser.token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setSeats(
          seats.map((seat) =>
            seat.seatId === editingSeat.seatId ||
            (seat.pairGroupId && seat.pairGroupId === editingSeat.pairGroupId)
              ? { ...seat, isAvailable: response.data.isAvailable }
              : seat
          )
        );
        setSuccessMessage(t("admin.seatUpdateSuccess"));
        setShowSeatForm(false);
        setEditingSeat(null);
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        const errorMessage =
          error.response?.status === 400
            ? t("admin.seatNotFound")
            : error.response?.data?.message || t("admin.seatUpdateError");
        setError(errorMessage);
        console.error("Error updating seat:", error);
        setTimeout(() => setError(null), 5000);
      }
    };

    const seatTypes = Array.from(
      new Set(seats.map((seat) => seat.typeName).filter(Boolean))
    );
    const seatRows = Array.from(
      new Set(seats.map((seat) => seat.seatRow).filter(Boolean))
    );

    const filteredSeats = seats.filter((seat) => {
      const matchAuditorium =
        auditoriumFilter === "all" ||
        seat.auditoriumId === parseInt(auditoriumFilter);
      const matchType =
        seatTypeFilter === "all" || seat.typeName === seatTypeFilter;
      const matchRow =
        seatRowFilter === "all" || seat.seatRow === seatRowFilter;
      return matchAuditorium && matchType && matchRow;
    });

    const indexOfLastItem = currentPage.seats * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentSeats = filteredSeats.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredSeats.length / itemsPerPage);

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("admin.seatManagement")}</h2>
          <div className="filter-actions">
            <select
              value={auditoriumFilter}
              onChange={(e) => setAuditoriumFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.selectAuditorium")}</option>
              {rooms.map((room) => (
                <option key={room.auditoriumId} value={room.auditoriumId}>
                  {room.name} (
                  {branches.find((b) => b.branchId === room.branchId)?.name ||
                    t("admin.unknownBranch")}
                  )
                </option>
              ))}
            </select>

            <select
              value={seatTypeFilter}
              onChange={(e) => setSeatTypeFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.allSeatTypes")}</option>
              {seatTypes.map((type, index) => (
                <option key={index} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={seatRowFilter}
              onChange={(e) => setSeatRowFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t("admin.allSeatRows")}</option>
              {seatRows.map((row, idx) => (
                <option key={idx} value={row}>
                  {row}
                </option>
              ))}
            </select>
          </div>
        </div>

        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}
        {error && <div className="error-message">{error}</div>}

        {showSeatForm && editingSeat && (
          <div className="form-overlay">
            <div className="form-container">
              <div className="form-header">
                <h3 className="form-title">{t("admin.updateSeatStatus")}</h3>
                <button
                  className="close-button"
                  onClick={() => setShowSeatForm(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmitSeat} className="form-grid">
                <div className="input-group">
                  <label className="input-label">{t("admin.seatNumber")}</label>
                  <input
                    type="text"
                    value={editingSeat.seatNumber}
                    className="input-field"
                    disabled
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.seatType")}</label>
                  <input
                    type="text"
                    value={editingSeat.typeName || "N/A"}
                    className="input-field"
                    disabled
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.seatRow")}</label>
                  <input
                    type="text"
                    value={editingSeat.seatRow || "N/A"}
                    className="input-field"
                    disabled
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.seatColumn")}</label>
                  <input
                    type="text"
                    value={editingSeat.seatColumn || "N/A"}
                    className="input-field"
                    disabled
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t("admin.seatStatus")}</label>
                  <select
                    value={editingSeat.isAvailable}
                    onChange={(e) =>
                      setEditingSeat({
                        ...editingSeat,
                        isAvailable: e.target.value === "true",
                      })
                    }
                    className="input-field"
                  >
                    <option value={true}>{t("admin.seatActive")}</option>
                    <option value={false}>{t("admin.seatMaintenance")}</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {t("admin.pairGroupId")}
                  </label>
                  <input
                    type="text"
                    value={editingSeat.pairGroupId || "N/A"}
                    className="input-field"
                    disabled
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-button">
                    {t("admin.update")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSeatForm(false)}
                    className="cancel-button"
                  >
                    {t("admin.cancel")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("admin.seatNumber")}</th>
                <th>{t("admin.seatType")}</th>
                <th>{t("admin.seatRow")}</th>
                <th>{t("admin.seatColumn")}</th>
                <th>{t("admin.seatStatus")}</th>
                <th>{t("admin.pairGroupId")}</th>
                <th>{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {currentSeats.map((seat) => (
                <tr key={seat.seatId}>
                  <td>{seat.seatNumber}</td>
                  <td>{seat.typeName || "N/A"}</td>
                  <td>{seat.seatRow || "N/A"}</td>
                  <td>{seat.seatColumn || "N/A"}</td>
                  <td>
                    <span
                      className={
                        seat.isAvailable
                          ? "status-active"
                          : "status-maintenance"
                      }
                    >
                      {seat.isAvailable
                        ? t("admin.seatActive")
                        : t("admin.seatMaintenance")}
                    </span>
                  </td>
                  <td>{seat.pairGroupId || "N/A"}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEditSeat(seat)}
                        className="edit-button"
                      >
                        {t("admin.edit")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredSeats.length > itemsPerPage && (
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => paginate("seats", currentPage.seats - 1)}
              disabled={currentPage.seats === 1}
            >
              {t("admin.previous")}
            </button>

            {getPaginationRange(currentPage.seats, totalPages).map(
              (item, index) =>
                item === "..." ? (
                  <span key={`dots-${index}`} className="pagination-button">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    className={`pagination-button ${
                      currentPage.seats === item ? "active" : ""
                    }`}
                    onClick={() => paginate("seats", item)}
                  >
                    {item}
                  </button>
                )
            )}

            <button
              className="pagination-button"
              onClick={() => paginate("seats", currentPage.seats + 1)}
              disabled={currentPage.seats === totalPages}
            >
              {t("admin.next")}
            </button>
            <span className="pagination-info">
              {t("admin.totalSeats")}: {filteredSeats.length}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="admin-container">
      <div className="tab-container">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={activeTab === "dashboard" ? "tab active" : "tab"}
        >
          {t("admin.dashboard")}
        </button>
        <button
          onClick={() => setActiveTab("movies")}
          className={activeTab === "movies" ? "tab active" : "tab"}
        >
          {t("admin.movieManagement")}
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={activeTab === "users" ? "tab active" : "tab"}
        >
          {t("admin.userManagement")}
        </button>
        <button
          onClick={() => setActiveTab("memberships")}
          className={activeTab === "memberships" ? "tab active" : "tab"}
        >
          {t("admin.membershipManagement")}
        </button>
        <button
          onClick={() => setActiveTab("screening-periods")}
          className={activeTab === "screening-periods" ? "tab active" : "tab"}
        >
          {t("admin.screeningPeriodManagement")}
        </button>
        <button
          onClick={() => setActiveTab("showtimes")}
          className={activeTab === "showtimes" ? "tab active" : "tab"}
        >
          {t("admin.showtimeManagement")}
        </button>
        <button
          onClick={() => setActiveTab("news")}
          className={activeTab === "news" ? "tab active" : "tab"}
        >
          {t("admin.newsManagement")}
        </button>
        <button
          onClick={() => setActiveTab("discounts")}
          className={activeTab === "discounts" ? "tab active" : "tab"}
        >
          {t("admin.discountManagement")}
        </button>
        <button
          onClick={() => setActiveTab("rooms")}
          className={activeTab === "rooms" ? "tab active" : "tab"}
        >
          {t("admin.roomManagement")}
        </button>
        <button
          onClick={() => setActiveTab("seats")}
          className={activeTab === "seats" ? "tab active" : "tab"}
        >
          {t("admin.seatManagement")}
        </button>
      </div>

      <div className="content">
        {activeTab === "dashboard" && renderDashboard()}
        {activeTab === "movies" && renderMovieManagement()}
        {activeTab === "users" && renderUserManagement()}
        {activeTab === "memberships" && renderMembershipManagement()}
        {activeTab === "screening-periods" && renderScreeningPeriodManagement()}
        {activeTab === "showtimes" && renderShowtimeManagement()}
        {activeTab === "bookings" && (
          <div>
            <h2 className="section-title">{t("admin.bookingManagement")}</h2>
            <p className="placeholder-text">
              {t("admin.bookingManagementDesc")}
            </p>
          </div>
        )}
        {activeTab === "news" && renderNewsManagement()}
        {activeTab === "discounts" && renderDiscountManagement()}
        {activeTab === "rooms" && renderRoomManagement()}
        {activeTab === "seats" && renderSeatManagement()}
      </div>
    </div>
  );
}

export default AdminPage;
