import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../style/ManagerPage.css";

const ManagerPage = ({ currentUser }) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("overview");
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [stats, setStats] = useState({
        todayBookings: 89,
        todayRevenue: 12500000,
        activeScreens: 6,
        totalStaff: 0,
        weeklyBookings: 542,
        monthlyRevenue: 156000000,
    });
    const [newAccount, setNewAccount] = useState({
        email: '',
        password: '',
        fullName: '',
        phoneNumber: '',
        branchId: '',
        role: 'STAFF',
    });
    const [showAccountForm, setShowAccountForm] = useState(false);
    const [statusFilter, setStatusFilter] = useState("all");
    const [staff, setStaff] = useState([]);
    const [reports, setReports] = useState([]);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showtimes, setShowtimes] = useState([]);
    const [showShowtimeForm, setShowShowtimeForm] = useState(false);
    const [editingShowtime, setEditingShowtime] = useState(null);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalTicketsSold, setTotalTicketsSold] = useState(0);
    const [totalMembers, setTotalMembers] = useState(0);
    const [newShowtime, setNewShowtime] = useState({
        branchId: "",
        movieId: "",
        periodId: "",
        auditoriumId: "",
        date: "",
        time: "",
        endTime: '',
    });
    const [showShowtimeDeleteModal, setShowShowtimeDeleteModal] = useState(false);
    const [showtimeToDelete, setShowtimeToDelete] = useState(null);
    const [showtimeFilters, setShowtimeFilters] = useState({
        date: "",
        movieId: "",
        status: "all",
    });
    const [branches, setBranches] = useState([]);
    const [movies, setMovies] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [screeningPeriods, setScreeningPeriods] = useState([]);

    const [currentPage, setCurrentPage] = useState({
        movies: 1,
        users: 1,
        rooms: 1,
        screeningPeriods: 1,
        showtimes: 1,
        seats: 1
    });

    const itemsPerPage = 10;

    const paginate = (tab, pageNumber) => {
        setCurrentPage(prev => ({ ...prev, [tab]: pageNumber }));
    };

    const getPaginationRange = (currentPage, totalPages, siblingCount = 1) => {
        const totalPageNumbers = siblingCount * 2 + 5;

        if (totalPages <= totalPageNumbers) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const leftSiblingIndex = Math.max(currentPage - siblingCount, 2);
        const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages - 1);

        const showLeftDots = leftSiblingIndex > 2;
        const showRightDots = rightSiblingIndex < totalPages - 1;

        const range = [];

        range.push(1); // Trang đầu

        if (showLeftDots) {
            range.push('...');
        }

        for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
            range.push(i);
        }

        if (showRightDots) {
            range.push('...');
        }

        range.push(totalPages); // Trang cuối

        return range;
    };

    const navigate = useNavigate();
    const API_BASE_URL = "http://localhost:8080";

    useEffect(() => {
        if (!currentUser?.token || !currentUser?.branchId) {
            setError(t("manager.invalidLoginInfo"));
            navigate("/login");
            return;
        }

        let isMounted = true;

        const fetchShowtimes = async () => {
            try {
                setLoading(true);
                let url = `${API_BASE_URL}/api/showtimes`;
                if (showtimeFilters.status === "Đang chiếu") {
                    url = `${API_BASE_URL}/api/showtimes/active`;
                } else if (showtimeFilters.movieId) {
                    url += `?movieId=${showtimeFilters.movieId}&branchId=${currentUser.branchId}`;
                } else {
                    url += `?branchId=${currentUser.branchId}`;
                }
                const response = await axios.get(url, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                });
                if (isMounted) {
                    console.log('Showtimes response:', response.data);
                    setShowtimes(response.data || []);
                }
            } catch (error) {
                if (isMounted) {
                    const errorMessage = error.response?.data?.message || t("manager.errorLoadingShowtimes");
                    setError(errorMessage);
                    console.error("Error fetching showtimes:", error);
                }
            } finally {
                setLoading(false);
            }
        };

        const fetchStaff = async () => {
            try {
                if (!currentUser.branchId) {
                    throw new Error(t("manager.branchNotFound"));
                }
                console.log("Fetching staff with branchId:", currentUser.branchId);
                const response = await axios.get(`${API_BASE_URL}/api/accounts/staff`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                    params: { branchId: currentUser.branchId },
                });
                if (isMounted) {
                    const staffData = response.data || [];
                    console.log("Staff data received from API:", staffData);
                    setStaff(staffData);
                    setStats((prev) => ({ ...prev, totalStaff: staffData.length }));
                    if (staffData.length === 0) {
                        setError(t("manager.noStaffInBranch"));
                    } else {
                        setError(null);
                    }
                }
            } catch (error) {
                if (isMounted) {
                    setError(error.response?.data.message || t("manager.errorLoadingStaff"));
                    console.error("Error fetching staff:", error);
                }
            }
        };

        const fetchScreeningPeriods = async () => {
            try {
                console.log('Fetching screening periods for branchId:', currentUser.branchId);
                const response = await axios.get(`${API_BASE_URL}/api/screening-periods`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                    params: { branchId: currentUser.branchId },
                });
                if (isMounted) {
                    console.log('Screening periods response:', response.data);
                    setScreeningPeriods(response.data || []);
                    if (response.data.length === 0) {
                        setError(t("manager.noScreeningPeriods"));
                    }
                }
            } catch (error) {
                if (isMounted) {
                    setError(error.response?.data?.message || t("manager.errorLoadingScreeningPeriods"));
                    console.error("Error fetching screening periods:", error);
                }
            }
        };


        const fetchBranches = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/branches`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                });
                if (isMounted) setBranches(response.data || []);
            } catch (error) {
                if (isMounted) {
                    setError(error.response?.data.message || t("manager.errorLoadingBranches"));
                    console.error("Error fetching branches:", error);
                }
            }
        };

        const fetchMovies = async () => {
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/api/movies/with-screening-periods`,
                    {
                        headers: { Authorization: `Bearer ${currentUser.token}` },
                        params: { branchId: currentUser.branchId }
                    }
                );
                const moviesData = response.data;
                if (isMounted) {
                    setMovies(Array.isArray(moviesData) ? moviesData : []);
                }
            } catch (error) {
                if (isMounted) {
                    setError(error.response?.data.message || t("manager.errorLoadingMovies"));
                    console.error("Error fetching movies:", error);
                }
            }
        };

        const fetchRooms = async () => {
            try {
                console.log('Fetching rooms for branchId:', currentUser.branchId);
                const response = await axios.get(`${API_BASE_URL}/api/auditoriums`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                    params: { branchId: currentUser.branchId },
                });
                if (isMounted) {
                    console.log('Rooms response:', response.data);
                    setRooms(response.data || []);
                }
            } catch (error) {
                if (isMounted) {
                    setError(error.response?.data.message || t("manager.errorLoadingRooms"));
                    console.error("Error fetching rooms:", error);
                }
            }
        };

        const fetchData = async () => {
            setLoading(true);
            try {
                await Promise.all([fetchMovies(), fetchShowtimes(), fetchBranches(), fetchStaff(), fetchScreeningPeriods(), fetchRooms()]);
            } catch (error) {
                setError(t("manager.errorFetchingData"));
                console.error("Error in fetchData:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [currentUser, navigate, API_BASE_URL, showtimeFilters]);

    const filteredStaff = staff.filter((user) => {
        if (user.roleName !== "STAFF") return false;
        const statusMatch =
            statusFilter === "all" ||
            (statusFilter === "active" && user.active) ||
            (statusFilter === "banned" && !user.active);
        return statusMatch;
    });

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
                    console.error("Response error:", err.response.status, err.response.data);
                } else if (err.request) {
                    console.error("No response received:", err.request);
                } else {
                    console.error("Error setting up request:", err.message);
                }
                setError(t("manager.errorLoadingStatistics"));
            }
        };

        fetchStatistics();
    }, [currentUser]);

    const renderOverview = () => {
        return (
            <div>
                <h2 className="section-title">{t("manager.overview")}</h2>
                <div className="dashboard-grid">
                    <div className="dashboard-card" onClick={() => {
                        console.log("Navigate to /statistics/revenue");
                        navigate("/statistics/revenue");
                    }} style={{ cursor: "pointer" }}>
                        <h3 className="card-title">{t("manager.totalRevenue")}</h3>
                        <p className="card-value">{totalRevenue.toLocaleString()} VNĐ</p>
                    </div>
                    <div className="dashboard-card" onClick={() => navigate("/statistics/tickets")} style={{ cursor: "pointer" }}>
                        <h3 className="card-title">{t("manager.ticketsSold")}</h3>
                        <p className="card-value">{totalTicketsSold.toLocaleString()}</p>
                    </div>
                    <div className="dashboard-card">
                        <h3 className="card-title">{t("manager.nowShowingMovies")}</h3>
                        <p className="card-value">{movies ? movies.filter((m) => m.status === "NOW_SHOWING").length : 0}</p>
                    </div>
                    <div className="dashboard-card" onClick={() => navigate("/statistics/members")} style={{ cursor: "pointer" }}>
                        <h3 className="card-title">{t("manager.members")}</h3>
                        <p className="card-value">{totalMembers.toLocaleString()}</p>
                    </div>
                </div>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <div className="content-grid">
                    <div className="manager-card">
                        <div className="card-header">
                            <h3 className="card-title">{t("manager.todaySchedule")}</h3>
                        </div>
                        <div className="card-content">
                            <div className="schedule-list">
                                                            {showtimes.length === 0 ? (
                                <p>{t("manager.noShowtimesToday")}</p>
                            ) : (
                                    showtimes.slice(0, 4).map((schedule) => (
                                        <div key={schedule.showtimeId || `temp-${Math.random()}`} className="schedule-item">
                                            <div className="schedule-info">
                                                <h4 className="schedule-movie">{schedule.movieTitle || t("manager.unknown")}</h4>
                                                <div className="schedule-details">
                                                    <span>{schedule.auditoriumName || t("manager.unknown")}</span>
                                                    <span>{new Date(schedule.showDateTime).toTimeString().slice(0, 5) || t("manager.unknown")}</span>
                                                </div>
                                            </div>
                                            <span className={`manager-status-badge ${schedule.status === 'Đang chiếu' ? 'active' : 'inactive'}`}>
                                                {schedule.status === "Đang chiếu" ? t("manager.nowShowing") : t("manager.finished")}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="manager-card">
                        <div className="card-header">
                            <h3 className="card-title">{t("manager.currentShiftStaff")}</h3>
                        </div>
                        <div className="card-content">
                            <div className="staff-list">
                                                            {filteredStaff.length === 0 ? (
                                <p>{t("manager.noStaffWithSelectedStatus")}</p>
                            ) : (
                                    filteredStaff.slice(0, 4).map((member) => (
                                        <div key={member.accountId} className="staff-item">
                                            <div className="staff-info">
                                                <h4 className="staff-name">{member.fullName || t("manager.unknown")}</h4>
                                                <div className="staff-details">
                                                    <span>{member.position || t("manager.undetermined")}</span>
                                                    <span>{member.shift || t("manager.undetermined")}</span>
                                                </div>
                                            </div>
                                            <span className={`manager-status-badge ${member.active ? "active" : "banned"}`}>
                                                {member.active ? t("manager.working") : t("manager.off")}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

// Add useEffect at the top of your component (outside renderShowtimeManagement)
    useEffect(() => {
        const movie = movies.find(m => m.movieId === parseInt(newShowtime.movieId));
        if (movie && newShowtime.time) {
            const calculatedEndTime = calculateEndTime(newShowtime.time, movie.duration);
            setNewShowtime(prev => ({ ...prev, endTime: calculatedEndTime }));
        }
    }, [newShowtime.time, newShowtime.movieId]);

// Function to calculate end time
    const calculateEndTime = (startTime, duration) => {
        if (!startTime || isNaN(duration)) return '';
        const [hours, minutes] = startTime.split(':').map(Number);
        const totalMinutes = hours * 60 + minutes + duration + 15; // Add 15 minutes buffer
        const endHours = Math.floor(totalMinutes / 60) % 24;
        const endMinutes = totalMinutes % 60;
        return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
    };

    const renderShowtimeManagement = () => {
        // Lọc phim theo chi nhánh của manager
        const filteredMovies = movies.filter(movie =>
            screeningPeriods.some(period =>
                period.branchId === Number(currentUser.branchId) &&
                period.movieId === movie.movieId
            )
        );

        // Lọc phòng theo chi nhánh của manager
        const filteredRooms = rooms.filter(room =>
            room.branchId === Number(currentUser.branchId)
        );

        // Lọc lịch chiếu theo chi nhánh và phim
        const filteredScreeningPeriods = screeningPeriods.filter(period =>
            period.branchId === Number(currentUser.branchId) &&
            (!newShowtime.movieId || period.movieId === parseInt(newShowtime.movieId))
        );

        // Lọc suất chiếu theo bộ lọc
        const filteredShowtimes = showtimes
            .filter(st => st.branchId === Number(currentUser.branchId))
            .filter(st => {
                const showDate = st.showDateTime.split('T')[0];
                const dateMatch = !showtimeFilters.date || showDate === showtimeFilters.date;
                const movieMatch = !showtimeFilters.movieId || st.movieId === parseInt(showtimeFilters.movieId);
                const statusMatch =
                    showtimeFilters.status === "all" ||
                    st.status === showtimeFilters.status;
                return dateMatch && movieMatch && statusMatch;
            });

        // Pagination logic
        const itemsPerPage = 10; // Adjust as needed
        const indexOfLastItem = currentPage.showtimes * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        const currentShowtimes = filteredShowtimes.slice(indexOfFirstItem, indexOfLastItem);
        const totalPages = Math.ceil(filteredShowtimes.length / itemsPerPage);

        // Validate dữ liệu suất chiếu
        const validateShowtime = () => {
            if (!newShowtime.movieId) return t('manager.pleaseSelectMovie');
            if (!newShowtime.periodId) return t('manager.pleaseSelectSchedule');
            if (!newShowtime.auditoriumId) return t('manager.pleaseSelectAuditorium');
            if (!newShowtime.date) return t('manager.pleaseSelectDate');
            if (!newShowtime.time) return t('manager.pleaseSelectTime');

            const selectedPeriod = filteredScreeningPeriods.find(period =>
                period.periodId === parseInt(newShowtime.periodId)
            );
            if (!selectedPeriod) return t('manager.invalidSchedule');

            const selectedDate = new Date(newShowtime.date);
            const startDate = new Date(selectedPeriod.startDate);
            const endDate = new Date(selectedPeriod.endDate);

            if (selectedDate < startDate || selectedDate > endDate) {
                return t('manager.dateOutOfRange', { startDate: selectedPeriod.startDate, endDate: selectedPeriod.endDate });
            }

            const showDateTime = new Date(`${newShowtime.date}T${newShowtime.time}:00`);
            if (isNaN(showDateTime.getTime())) {
                return t('manager.invalidTime');
            }

            // Kiểm tra xung đột suất chiếu
            const conflict = showtimes.some(st =>
                st.auditoriumId === parseInt(newShowtime.auditoriumId) &&
                st.showDateTime === `${newShowtime.date}T${newShowtime.time}:00` &&
                (!editingShowtime || st.showtimeId !== editingShowtime.showtimeId)
            );
            if (conflict) {
                return t('manager.auditoriumConflict');
            }

            // Kiểm tra trùng lặp thời gian (overlap)
            if (!editingShowtime) {
                const newStart = new Date(`${newShowtime.date}T${newShowtime.time}`);
                const movie = movies.find(m => m.movieId === parseInt(newShowtime.movieId));
                if (!movie) {
                    return t("manager.noValidMovieSelected");
                }

                const newEnd = new Date(newStart.getTime() + (movie.duration + 15) * 60000);

                const isOverlapping = showtimes.some(s => {
                    const sDate = s.showDateTime.split('T')[0];
                    return (
                        s.auditoriumId === parseInt(newShowtime.auditoriumId) &&
                        sDate === newShowtime.date &&
                        s.endTime && s.showDateTime &&
                        newStart < new Date(s.endTime) &&
                        newEnd > new Date(s.showDateTime)
                    );
                });

                if (isOverlapping) {
                    return t("manager.timeOverlap");
                }
            }

            return null;
        };

        const handleAddShowtime = () => {
            setShowShowtimeForm(true);
            setEditingShowtime(null);
            setNewShowtime({
                branchId: currentUser.branchId.toString(),
                movieId: '',
                periodId: '',
                auditoriumId: '',
                date: '',
                time: '',
                endTime: '',
            });
            setError(null);
            setSuccessMessage(null);
        };

        const handleEditShowtime = (showtime) => {
            const dateObj = new Date(showtime.showDateTime);
            const movie = movies.find(m => m.title === showtime.movieTitle);
            const movieId = movie ? movie.movieId.toString() : '';
            const period = screeningPeriods.find(p =>
                p.movieId === movie?.movieId && p.branchId === Number(currentUser.branchId)
            );
            const periodId = period ? period.periodId.toString() : '';
            const auditorium = rooms.find(r => r.name === showtime.auditoriumName);
            const auditoriumId = auditorium ? auditorium.auditoriumId.toString() : '';
            const calculatedEndTime = movie && showtime.showDateTime
                ? calculateEndTime(dateObj.toTimeString().slice(0, 5), movie.duration)
                : '';

            setShowShowtimeForm(true);
            setEditingShowtime(showtime);
            setNewShowtime({
                branchId: currentUser.branchId.toString(),
                movieId,
                periodId,
                auditoriumId,
                date: dateObj.toISOString().split("T")[0],
                time: dateObj.toTimeString().slice(0, 5),
                endTime: calculatedEndTime,
            });
            setError(null);
            setSuccessMessage(null);
        };

        const handleDeleteShowtime = async (id) => {
            try {
                console.log('Deleting showtime with ID:', id);
                await axios.delete(`${API_BASE_URL}/api/showtimes/${id}`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                });
                setShowtimes(showtimes.filter(st => st.showtimeId !== id));
                setSuccessMessage(t('manager.deleteShowtimeSuccess'));
                setTimeout(() => setSuccessMessage(null), 3000);
            } catch (error) {
                const errorMessage = error.response
                    ? `${t('manager.apiError')}: ${error.response.status} - ${error.response.data?.message || error.response.statusText}`
                    : `${t('manager.connectionError')}: ${error.message}`;
                console.error('Chi tiết lỗi:', error);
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
                setError(t('auth.sessionExpired'));
                setTimeout(() => setError(null), 5000);
                navigate("/login");
                return;
            }

            const validationError = validateShowtime();
            if (validationError) {
                setError(validationError);
                setTimeout(() => setError(null), 5000);
                return;
            }

            const movie = movies.find(m => m.movieId === parseInt(newShowtime.movieId));
            const endTime = calculateEndTime(newShowtime.time, movie?.duration);

            const payload = {
                movieId: parseInt(newShowtime.movieId),
                branchId: Number(currentUser.branchId),
                auditoriumId: parseInt(newShowtime.auditoriumId),
                periodId: parseInt(newShowtime.periodId),
                showDateTime: `${newShowtime.date}T${newShowtime.time}:00`,
                endTime: `${newShowtime.date}T${endTime}:00`,
            };

            console.log('Payload gửi đi:', payload);

            try {
                if (editingShowtime) {
                    const response = await axios.put(
                        `${API_BASE_URL}/api/showtimes/${editingShowtime.showtimeId}`,
                        payload,
                        { headers: { Authorization: `Bearer ${currentUser.token}` } }
                    );
                    console.log('Phản hồi từ API (PUT):', response.data);
                    setShowtimes(showtimes.map(st =>
                        st.showtimeId === editingShowtime.showtimeId ? { ...st, ...response.data } : st
                    ));
                    setSuccessMessage(t('manager.updateShowtimeSuccess'));
                } else {
                    const response = await axios.post(
                        `${API_BASE_URL}/api/showtimes`,
                        payload,
                        { headers: { Authorization: `Bearer ${currentUser.token}` } }
                    );
                    console.log('Phản hồi từ API (POST):', response.data);
                    setShowtimes([...showtimes, response.data]);
                    setSuccessMessage(t('manager.addShowtimeSuccess'));
                }
                setShowShowtimeForm(false);
                setNewShowtime({
                    branchId: currentUser.branchId.toString(),
                    movieId: '',
                    periodId: '',
                    auditoriumId: '',
                    date: '',
                    time: '',
                    endTime: '',
                });
                setEditingShowtime(null);
                setTimeout(() => setSuccessMessage(null), 3000);
            } catch (error) {
                const errorMessage = error.response
                    ? `${t('manager.apiError')}: ${error.response.status} - ${error.response.data?.message || error.response.statusText}`
                    : `${t('manager.connectionError')}: ${error.message}`;
                console.error('Chi tiết lỗi:', error);
                setError(errorMessage);
                setTimeout(() => setError(null), 5000);
            }
        };

        if (loading) return <div>{t('common.loading')}</div>;

        return (
            <div>
                <div className="section-header">
                    <h2 className="section-title">{t('manager.showtimeManagement')}</h2>
                    <div className="filter-actions">
                        <input
                            type="date"
                            value={showtimeFilters.date}
                            onChange={(e) => setShowtimeFilters({ ...showtimeFilters, date: e.target.value })}
                            className="input-field"
                        />
                        <select
                            value={showtimeFilters.movieId}
                            onChange={(e) => setShowtimeFilters({ ...showtimeFilters, movieId: e.target.value })}
                            className="input-field"
                        >
                            <option value="">{t('manager.allMovies')}</option>
                            {filteredMovies.map(movie => (
                                <option key={movie.movieId} value={movie.movieId}>
                                    {movie.title}
                                </option>
                            ))}
                            {filteredMovies.length === 0 && (
                                <option value="" disabled>{t('manager.noMoviesInBranch')}</option>
                            )}
                        </select>
                        <select
                            value={showtimeFilters.status}
                            onChange={(e) => setShowtimeFilters({ ...showtimeFilters, status: e.target.value })}
                            className="input-field"
                        >
                            <option value="all">{t('manager.allStatuses')}</option>
                            <option value="Đang chiếu">{t('manager.nowShowing')}</option>
                            <option value="Đã chiếu">{t('manager.finished')}</option>
                        </select>
                        <button onClick={handleAddShowtime} className="add-button">
                            {t('manager.addShowtime')}
                        </button>
                    </div>
                </div>
                {successMessage && <div className="success-message">{successMessage}</div>}
                {error && <div className="error-message">{error}</div>}
                {showShowtimeForm && (
                    <div className="form-overlay">
                        <div className="form-container">
                            <div className="form-header">
                                                            <h3 className="form-title">
                                {editingShowtime ? t("manager.editShowtime") : t("manager.addNewShowtime")}
                            </h3>
                                <button className="close-button" onClick={() => setShowShowtimeForm(false)}>
                                    ×
                                </button>
                            </div>
                            <form onSubmit={handleSubmitShowtime} className="form-grid">
                                <div className="input-group">
                                    <label className="input-label">{t('manager.branch')}</label>
                                    <select
                                        value={newShowtime.branchId}
                                        onChange={(e) => setNewShowtime({ ...newShowtime, branchId: e.target.value })}
                                        className="input-field"
                                        required
                                        disabled
                                    >
                                        <option value={currentUser.branchId}>
                                            {branches.find(b => b.branchId === Number(currentUser.branchId))?.name || t('manager.branch')}
                                        </option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.movie')}</label>
                                    <select
                                        value={newShowtime.movieId}
                                        onChange={(e) => {
                                            setNewShowtime({
                                                ...newShowtime,
                                                movieId: e.target.value,
                                                periodId: '',
                                                auditoriumId: '',
                                                date: '',
                                                time: '',
                                                endTime: '',
                                            });
                                        }}
                                        className="input-field"
                                        required
                                        disabled={editingShowtime}
                                    >
                                        <option value="">{t('manager.selectMovie')}</option>
                                        {filteredMovies.length > 0 ? (
                                            filteredMovies.map(movie => (
                                                <option key={movie.movieId} value={movie.movieId}>
                                                    {movie.title}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="" disabled>{t('manager.noMoviesInBranch')}</option>
                                        )}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.schedule')}</label>
                                    <select
                                        value={newShowtime.periodId}
                                        onChange={(e) => {
                                            setNewShowtime({
                                                ...newShowtime,
                                                periodId: e.target.value,
                                                auditoriumId: '',
                                                date: '',
                                                time: '',
                                                endTime: '',
                                            });
                                        }}
                                        className="input-field"
                                        required
                                        disabled={editingShowtime || !newShowtime.movieId}
                                    >
                                        <option value="">{t('manager.selectSchedule')}</option>
                                        {filteredScreeningPeriods.length > 0 ? (
                                            filteredScreeningPeriods.map(period => (
                                                <option key={period.periodId} value={period.periodId}>
                                                    {`${period.startDate} - ${period.endDate}`}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="" disabled>{t('manager.noSchedules')}</option>
                                        )}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.auditorium')}</label>
                                    <select
                                        value={newShowtime.auditoriumId}
                                        onChange={(e) =>
                                            setNewShowtime({ ...newShowtime, auditoriumId: e.target.value })
                                        }
                                        className="input-field"
                                        required
                                        disabled={!newShowtime.periodId}
                                    >
                                        <option value="">{t('manager.selectAuditorium')}</option>
                                        {filteredRooms.length > 0 ? (
                                            filteredRooms.map(room => (
                                                <option key={room.auditoriumId} value={room.auditoriumId}>
                                                    {room.name}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="" disabled>{t('manager.noAuditoriums')}</option>
                                        )}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.showDate')}</label>
                                    <input
                                        type="date"
                                        value={newShowtime.date}
                                        onChange={(e) => setNewShowtime({ ...newShowtime, date: e.target.value })}
                                        className="input-field"
                                        required
                                        min={filteredScreeningPeriods.find(p => p.periodId === parseInt(newShowtime.periodId))?.startDate}
                                        max={filteredScreeningPeriods.find(p => p.periodId === parseInt(newShowtime.periodId))?.endDate}
                                        disabled={!newShowtime.periodId}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.showTime')}</label>
                                    <input
                                        type="time"
                                        value={newShowtime.time}
                                        onChange={(e) => setNewShowtime({ ...newShowtime, time: e.target.value })}
                                        className="input-field"
                                        required
                                        disabled={!newShowtime.date}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('manager.endTime')}</label>
                                    <input
                                        type="text"
                                        value={newShowtime.endTime}
                                        readOnly
                                        className="input-field"
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="submit" className="submit-button">
                                        {editingShowtime ? t("common.update") : t("common.add")}
                                    </button>
                                                                            <button
                                            type="button"
                                            onClick={() => setShowShowtimeForm(false)}
                                            className="cancel-button"
                                        >
                                            {t("common.cancel")}
                                        </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {showShowtimeDeleteModal && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3 className="modal-title">{t('manager.confirmDeleteShowtime')}</h3>
                            <p className="modal-text">
                                {t('manager.confirmDeleteShowtimeText', { 
                                    movieTitle: showtimeToDelete?.movieTitle, 
                                    branchName: showtimeToDelete?.branchName, 
                                    showDateTime: showtimeToDelete?.showDateTime 
                                })}
                            </p>
                            <div className="modal-actions">
                                <button
                                    onClick={() => handleDeleteShowtime(showtimeToDelete.showtimeId)}
                                    className="submit-button"
                                >
                                    {t("common.delete")}
                                </button>
                                <button
                                    onClick={() => setShowShowtimeDeleteModal(false)}
                                    className="cancel-button"
                                >
                                    {t("common.cancel")}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                        <tr>
                            <th>{t('manager.movie')}</th>
                            <th>{t('manager.auditorium')}</th>
                            <th>{t('manager.showDate')}</th>
                            <th>{t('manager.showTime')}</th>
                            <th>{t('manager.endTime')}</th>
                            <th>{t('manager.status')}</th>
                            <th>{t('common.actions')}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {currentShowtimes.slice().reverse().map(showtime => {
                            const [date, time] = showtime.showDateTime.split('T');
                            const endTime = showtime.endTime ? showtime.endTime.split('T')[1].slice(0, 5) : '—';
                            return (
                                <tr key={showtime.showtimeId}>
                                    <td>{showtime.movieTitle || t("manager.unknown")}</td>
                                    <td>{showtime.auditoriumName || t("manager.unknown")}</td>
                                    <td>{date}</td>
                                    <td>{time.slice(0, 5)}</td>
                                    <td>{endTime}</td>
                                    <td>
                                        <span className={showtime.status === 'Đang chiếu' ? 'status-active' : 'status-inactive'}>
                                            {showtime.status === "Đang chiếu" ? t("manager.nowShowing") : t("manager.finished")}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                onClick={() => handleEditShowtime(showtime)}
                                                className="edit-button"
                                            >
                                                {t("common.edit")}
                                            </button>
                                            <button
                                                onClick={() => confirmDeleteShowtime(showtime)}
                                                className="delete-button"
                                            >
                                                {t("common.delete")}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {currentShowtimes.length === 0 && (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center" }}>
                                    {t('manager.noShowtimesMatchFilter')}
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
                {filteredShowtimes.length > itemsPerPage && (
                    <div className="pagination-controls">
                        <button
                            className="pagination-button"
                            onClick={() => paginate('showtimes', currentPage.showtimes - 1)}
                            disabled={currentPage.showtimes === 1}
                        >
                            {t('common.previous')}
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                className={`pagination-button ${currentPage.showtimes === page ? 'active' : ''}`}
                                onClick={() => paginate('showtimes', page)}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            className="pagination-button"
                            onClick={() => paginate('showtimes', currentPage.showtimes + 1)}
                            disabled={currentPage.showtimes === totalPages}
                        >
                            {t('common.next')}
                        </button>
                        <span className="pagination-info">{t('manager.totalShowtimes', { count: filteredShowtimes.length })}</span>
                    </div>
                )}
            </div>
        );
    };

    const renderStaffManagement = () => {
        const handleSubmitAccount = async (e) => {
            e.preventDefault();

            if (!newAccount.email || !/\S+@\S+\.\S+/.test(newAccount.email)) {
                setError(t("manager.invalidEmail"));
                setTimeout(() => setError(null), 5000);
                return;
            }
            if (!newAccount.password || newAccount.password.length < 8) {
                setError(t("manager.passwordTooShort"));
                setTimeout(() => setError(null), 5000);
                return;
            }
            if (
                !newAccount.phoneNumber ||
                !/^\+?[0-9]{9,14}$/.test(newAccount.phoneNumber)
            ) {
                setError(t("manager.invalidPhoneNumber"));
                setTimeout(() => setError(null), 5000);
                return;
            }
            if (!newAccount.fullName) {
                setError(t("manager.fullNameRequired"));
                setTimeout(() => setError(null), 5000);
                return;
            }

            try {
                const accountData = {
                    email: newAccount.email,
                    password: newAccount.password,
                    fullName: newAccount.fullName,
                    phoneNumber: newAccount.phoneNumber,
                    branchId: Number(currentUser.branchId),
                };

                const response = await axios.post(
                    `${API_BASE_URL}/api/accounts/create?role=STAFF`,
                    accountData,
                    {
                        headers: {
                            Authorization: `Bearer ${currentUser.token}`,
                        },
                    }
                );

                setStaff([...staff, response.data]);
                setSuccessMessage(response.data.message || t("manager.createAccountSuccess"));
                setShowAccountForm(false);
                setNewAccount({
                    email: "",
                    password: "",
                    fullName: "",
                    phoneNumber: "",
                    branchId: currentUser.branchId,
                    role: "STAFF",
                });
                setTimeout(() => setSuccessMessage(null), 3000);
            } catch (error) {
                let errorMessage = t("manager.errorCreatingAccount");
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
                        errorMessage = t("manager.invalidTokenOrNoPermission");
                    } else if (error.response.status === 403) {
                        errorMessage = t("manager.noPermissionToCreateAccount");
                    } else {
                        errorMessage = data.message || data.error || errorMessage;
                    }
                } else if (error.request) {
                    errorMessage = t("manager.cannotConnectToServer");
                } else {
                    errorMessage = error.message;
                }
                setError(errorMessage);
                console.error("Error creating account:", error.response?.data);
                setTimeout(() => setError(null), 5000);
            }
        };

        return (
            <div>
                <div className="section-header">
                    <h2 className="section-title">{t('manager.staffManagement')}</h2>
                    <div className="filter-actions">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option value="all">{t('manager.allStatuses')}</option>
                            <option value="active">{t('manager.active')}</option>
                            <option value="banned">{t('manager.banned')}</option>
                        </select>
                        <button
                            className="add-button"
                            onClick={() => {
                                setShowAccountForm(true);
                                setNewAccount({
                                    email: "",
                                    password: "",
                                    fullName: "",
                                    phoneNumber: "",
                                    branchId: currentUser.branchId,
                                    role: "STAFF",
                                });
                            }}
                        >
                            {t('manager.addAccount')}
                        </button>
                    </div>
                </div>
                {successMessage && <div className="success-message">{successMessage}</div>}
                {error && <div className="error-message">{error}</div>}
                {showAccountForm && (
                    <div className="form-container">
                        <h3 className="form-title">{t('manager.addStaffAccount')}</h3>
                        <form onSubmit={handleSubmitAccount} className="form-grid">
                            <div>
                                <label>{t('auth.email')}</label>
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
                            <div>
                                <label>{t('auth.password')}</label>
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
                            <div>
                                <label>{t('auth.fullName')}</label>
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
                            <div>
                                <label>{t('auth.phone')}</label>
                                <input
                                    type="text"
                                    value={newAccount.phoneNumber}
                                    onChange={(e) =>
                                        setNewAccount({ ...newAccount, phoneNumber: e.target.value })
                                    }
                                    className="input-field"
                                    required
                                />
                            </div>
                            <div className="form-actions">
                                <button type="submit" className="submit-button">
                                    {t("common.add")}
                                </button>
                                                                    <button
                                        type="button"
                                        onClick={() => setShowAccountForm(false)}
                                        className="cancel-button"
                                    >
                                        {t("common.cancel")}
                                    </button>
                            </div>
                        </form>
                    </div>
                )}
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>{t('auth.fullName')}</th>
                                <th>{t('auth.email')}</th>
                                <th>{t('auth.phone')}</th>
                                <th>{t('manager.branch')}</th>
                                <th>{t('manager.status')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStaff.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center" }}>
                                        {t('manager.noStaffWithSelectedStatus')}
                                    </td>
                                </tr>
                            ) : (
                                filteredStaff.map((member) => (
                                    <tr key={member.accountId}>
                                        <td>{member.fullName || t("manager.unknown")}</td>
                                        <td>{member.email || t("manager.unknown")}</td>
                                        <td>{member.phoneNumber || t("manager.unknown")}</td>
                                        <td>{member.branchName || t("manager.unknown")}</td>
                                        <td>
                                            <span
                                                className={`manager-status-badge ${
    member.active ? "active" : "banned"
}`}
                                            >
                                                {member.active ? t("manager.active") : t("manager.banned")}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const renderScreeningPeriodManagement = () => {
        const filteredScreeningPeriods = screeningPeriods.filter(sp =>
            sp.branchId === Number(currentUser.branchId)
        );

        return (
            <div>
                <div className="section-header">
                    <h2 className="section-title">{t('manager.screeningPeriodManagement')}</h2>
                </div>
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>{t('manager.movie')}</th>
                                <th>{t('manager.branch')}</th>
                                <th>{t('manager.startDate')}</th>
                                <th>{t('manager.endDate')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredScreeningPeriods.map((sp) => (
                                <tr key={sp.periodId}>
                                <td>{sp.movieTitle || t("manager.notFound")}</td>
                                <td>{sp.branchName || t("manager.notFound")}</td>
                                    <td>{sp.startDate}</td>
                                    <td>{sp.endDate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="admin-container">
            <div className="tab-container">
                <button
                    onClick={() => setActiveTab("overview")}
                    className={activeTab === "overview" ? "tab active" : "tab"}
                >
                    {t('manager.overview')}
                </button>
                <button
                    onClick={() => setActiveTab("showtimes")}
                    className={activeTab === "showtimes" ? "tab active" : "tab"}
                >
                    {t('manager.showtimeManagement')}
                </button>
                <button
                    onClick={() => setActiveTab("staff")}
                    className={activeTab === "staff" ? "tab active" : "tab"}
                >
                    {t('manager.staffManagement')}
                </button>
                <button
                    onClick={() => setActiveTab("screeningperiod")}
                    className={activeTab === "screeningperiod" ? "tab active" : "tab"}
                >
                    {t('manager.screeningPeriodManagement')}
                </button>
            </div>
            <div className="content">
                {loading && <div>{t('common.loading')}</div>}
                {error && <div className="error-message">{error}</div>}
                {activeTab === "overview" && renderOverview()}
                {activeTab === "showtimes" && renderShowtimeManagement()}
                {activeTab === "staff" && renderStaffManagement()}
                {activeTab === "screeningperiod" && renderScreeningPeriodManagement()}
            </div>
        </div>
    );
};

export default ManagerPage;
