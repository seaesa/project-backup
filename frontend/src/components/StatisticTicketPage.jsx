import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import "../style/Statistic.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_BASE_URL = "http://localhost:8080";

export default function StatisticTicketPage({currentUser}) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [todayTicketsSummary, setTodayTicketsSummary] = useState(null);

    const [branches, setBranches] = useState([]);
    const [movies, setMovies] = useState([]);

    // Bộ lọc
    const [branchId, setBranchId] = useState("");
    const [movieId, setMovieId] = useState("");
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth() + 1);

    // Chế độ thống kê: daily, monthly, yearly, byMovieBranch
    const [mode, setMode] = useState("daily");
    const [data, setData] = useState([]);
    const [todayTicketTransactions, setTodayTicketTransactions] = useState([]);
    const [ticketTracsactionError, setTicketTransactionError] = useState(null);

    const parseOrNull = (val) => {
        const n = Number(val);
        return isNaN(n) ? null : n;
    };


    const filteredTodayTicketTransactions = useMemo(() => {
        if (currentUser.role === "manager" && currentUser.branchId) {
            return todayTicketTransactions.filter(
                t => t.BranchID?.toString() === currentUser.branchId.toString() || t.BranchName === branches.find(b => b.branchId.toString() === currentUser.branchId.toString())?.name
            );
        }
        return todayTicketTransactions;
    }, [todayTicketTransactions, currentUser, branches]);

    useEffect(() => {
        if (!currentUser) return;

        if (currentUser.role === "manager" && currentUser.branchId) {
            setBranchId(currentUser.branchId.toString());
        } else if (currentUser.role === "admin") {
            setBranchId("");
        }
    }, [currentUser]);


    useEffect(() => {
        if (!currentUser) return;

        const params = new URLSearchParams();
        if (currentUser.role === "manager" && currentUser.branchId) {
            params.append("branchId", currentUser.branchId);
        } else if (currentUser.role === "admin" && branchId) {
            params.append("branchId", branchId);
        }

        axios
            .get(`${API_BASE_URL}/api/statistics/today-ticket-summary?${params.toString()}`)
            .then((res) => setTodayTicketsSummary(res.data))
            .catch(() => setTodayTicketsSummary(null));
    }, [currentUser, branchId]);
    //
    useEffect(() => {
        axios.get(`${API_BASE_URL}/api/branches`).then(res => setBranches(res.data || []))
            .catch(() => setBranches([]));
        axios.get(`${API_BASE_URL}/api/statistics/movies-for-statistic`).then(res => setMovies(res.data || []))
            .catch(() => setMovies([]));
    }, []);


    useEffect(() => {
        setLoading(true);
        setError(null);

        let url = "";
        const params = new URLSearchParams();

        if (mode === "daily") {
            url = `${API_BASE_URL}/api/statistics/ticket-sales-daily-in-month`;
            params.append("year", year);
            params.append("month", month);
            if (branchId) params.append("branchId", parseOrNull(branchId));
            if (movieId) params.append("movieId", parseOrNull(movieId));
        } else if (mode === "monthly") {
            url = `${API_BASE_URL}/api/statistics/ticket-sales-monthly-in-year`;
            params.append("year", year);
            if (branchId) params.append("branchId", parseOrNull(branchId));
            if (movieId) params.append("movieId", parseOrNull(movieId));
        } else if (mode === "yearly") {
            url = `${API_BASE_URL}/api/statistics/ticket-sales-yearly`;
            if (branchId) params.append("branchId", parseOrNull(branchId));
            if (movieId) params.append("movieId", parseOrNull(movieId));
        } else if (mode === "byMovieBranch") {
            url = `${API_BASE_URL}/api/statistics/ticket-sales-by-movie-branch`;
            params.append("year", year);
            params.append("month", month);
            if (branchId) params.append("branchId", parseOrNull(branchId));
            if (movieId) params.append("movieId", parseOrNull(movieId));
        }

        axios.get(`${url}?${params.toString()}`)
            .then(res => {
                setData(res.data || []);
                setLoading(false);
            })
            .catch(() => {
                setError(t("common.cannotLoadData"));
                setData([]);
                setLoading(false);
            });
    }, [mode, year, month, branchId, movieId, t]);
//
    useEffect(() => {
        if (!currentUser) return;

        const params = new URLSearchParams();
        if (currentUser.role === "manager" && currentUser.branchId) {
            params.append("branchId", currentUser.branchId);
        } else if (currentUser.role === "admin" && branchId) {
            params.append("branchId", branchId);
        }

        setLoading(true);
        setTicketTransactionError(null);

        axios
            .get(`${API_BASE_URL}/api/statistics/today-ticket-transactions?${params.toString()}`)
            .then(res => setTodayTicketTransactions(res.data || []))
            .catch(() => setTicketTransactionError(t("common.cannotLoadTransactionHistory")))
            .finally(() => setLoading(false));
    }, [currentUser, branchId, t]);



    const rangeArray = (start, end) => {
        const arr = [];
        for (let i = start; i <= end; i++) arr.push(i);
        return arr;
    };

    const getFourYears = () => {
        const currentYear = new Date().getFullYear();
        return rangeArray(currentYear - 3, currentYear);
    };

    const chartData = useMemo(() => {
        if (!data) return { labels: [], datasets: [] };
        if (mode === "daily") {
            const days = rangeArray(1, 30);
            const mapData = {};
            data.forEach(item => {
                const day = item.Date ? new Date(item.Date).getDate() : null;
                if (day) mapData[day] = item.TotalTickets || 0;
            });
            const dataset = days.map(d => mapData[d] || 0);
            return {
                labels: days.map(String),
                datasets: [{ label: t("statistics.ticketsSold"), data: dataset, backgroundColor: "rgba(75, 192, 192, 0.6)" }]
            };
        } else if (mode === "monthly") {
            const months = rangeArray(1, 12);
            const mapData = {};
            data.forEach(item => {
                mapData[item.Month] = item.TotalTickets || 0;
            });
            const dataset = months.map(m => mapData[m] || 0);
            return {
                labels: months.map(m => `${t("statistics.monthLabel")} ${m}`),
                datasets: [{ label: t("statistics.ticketsSold"), data: dataset, backgroundColor: "rgba(75, 192, 192, 0.6)" }]
            };
        } else if (mode === "yearly") {
            const years = getFourYears();
            const mapData = {};
            data.forEach(item => {
                mapData[item.Year] = item.TotalTickets || 0;
            });
            const dataset = years.map(y => mapData[y] || 0);
            return {
                labels: years.map(String),
                datasets: [{ label: t("statistics.ticketsSold"), data: dataset, backgroundColor: "rgba(75, 192, 192, 0.6)" }]
            };
        } else if (mode === "byMovieBranch") {
            const labels = data.map(item => `${item.MovieTitle || t("common.unknown")} - ${item.BranchName || t("common.unknown")}`);
            const dataset = data.map(item => item.TotalTickets || 0);
            return {
                labels,
                datasets: [{ label: t("statistics.ticketsSold"), data: dataset, backgroundColor: "rgba(75, 192, 192, 0.6)" }]
            };
        }
        return { labels: [], datasets: [] };
    }, [data, mode, t]);

    return (
        <div className="statistic-container">
            <button onClick={() => navigate("/dashboard")} className="statistic-back-button">
                ← {t("common.backToDashboard")}
            </button>

            <h2 className="statistic-title">{t("statistics.ticketSalesStatistics")}</h2>

            <div className="statistic-today-revenue">
                <h3 className="statistic-today-title">{t("statistics.ticketsSoldToday")}</h3>
                {todayTicketsSummary ? (
                    <>
                        {(currentUser.role === "manager" && currentUser.branchId) && (
                            <p><b>{t("statistics.branch")}: {branches.find(b => b.branchId.toString() === currentUser.branchId.toString())?.name || t("statistics.undetermined")}</b></p>
                        )}
                        {(currentUser.role === "admin" && branchId) && (
                            <p><b>{t("statistics.branch")}: {branches.find(b => b.branchId.toString() === branchId)?.name || t("statistics.undetermined")}</b></p>
                        )}
                        {(currentUser.role === "admin" && !branchId) && (
                            <p><b>{t("statistics.branch")}: {t("statistics.allBranches")}</b></p>
                        )}
                        <p className="statistic-today-amount">{(todayTicketsSummary.TotalTicketsSold || 0).toLocaleString()}</p>
                        <p className="statistic-today-revenue">{t("statistics.totalRevenueToday")}: {(todayTicketsSummary.TotalRevenue || 0).toLocaleString()} VNĐ</p>
                    </>
                ) : (
                    <p>{t("common.noDataToday")}</p>
                )}
            </div>
            <div className="statistic-transactions">
                <h4 className="statistic-transactions-title">{t("statistics.todayTransactionHistory")}</h4>
                {todayTicketTransactions.length === 0 ? (
                    <p className="statistic-nonpm-transactions">{t("common.noTransactionsToday")}</p>
                ) : (
                    <table className="statistic-transactions-table">
                        <thead>
                        <tr>
                            <th>{t("statistics.ticketCode")}</th>
                            <th>{t("statistics.customer")}</th>
                            <th>{t("statistics.movie")}</th>
                            <th>{t("statistics.seatNumber")}</th>
                            <th>{t("statistics.combo")}</th>
                            <th>{t("statistics.showTime")}</th>
                            <th>{t("statistics.auditorium")}</th>
                            <th>{t("statistics.branch")}</th>
                            <th>{t("statistics.value")}</th>
                            <th>{t("statistics.time")}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredTodayTicketTransactions.length === 0 ? (
                            <tr>
                                <td colSpan={10} className="statistic-nonpm-transactions">
                                    {t("common.noTransactionsToday")}
                                </td>
                            </tr>
                        ) : (
                            filteredTodayTicketTransactions.map(t => (
                                <tr key={t.TicketID}>
                                    <td>{t.TransactionID}</td>
                                    <td>{t.FullName}</td>
                                    <td>{t.MovieTitle}</td>
                                    <td>{t.SeatNumber}</td>
                                    <td>{t.ComboName || t("common.none")}</td>
                                    <td>{new Date(t.ShowDateTime).toLocaleString("vi-VN")}</td>
                                    <td>{t.AuditoriumName}</td>
                                    <td>{t.BranchName}</td>
                                    <td>{t.TotalPrice.toLocaleString()} VNĐ</td>
                                    <td>{new Date(t.CreatedAt).toLocaleString("vi-VN")}</td>
                                </tr>
                            ))
                        )}
                        </tbody>

                    </table>
                )}
            </div>
            {loading && <p className="statistic-loading">{t("statistics.loadingData")}</p>}
            {ticketTracsactionError && <p className="statistic-error" style={{ color: "red" }}>{ticketTracsactionError}</p>}

            <div className="statistic-filters">
                <label className="statistic-mode-label">
                    {t("statistics.statisticsMode")}:
                    <select value={mode} onChange={e => setMode(e.target.value)} className="statistic-mode-select">
                        <option value="daily">{t("statistics.dailyInMonth")}</option>
                        <option value="monthly">{t("statistics.monthlyInYear")}</option>
                        <option value="yearly">{t("statistics.yearlyLast4Years")}</option>
                        <option value="byMovieBranch">{t("statistics.byMovieBranch")}</option>
                    </select>
                </label>

                {(mode === "daily" || mode === "monthly" || mode === "byMovieBranch") && (
                    <>
                        {mode === "daily" && (
                            <label className="statistic-month-label">
                                {t("statistics.month")}:
                                <input type="number" min={1} max={12} value={month} onChange={e => setMonth(Number(e.target.value))}
                                       className="statistic-month-input" />
                            </label>
                        )}
                        <label className="statistic-year-label">
                            {t("statistics.year")}:
                            <input type="number" min={2000} max={new Date().getFullYear()} value={year} onChange={e => setYear(Number(e.target.value))}
                                   className="statistic-year-input" />
                        </label>
                    </>
                )}

                {(mode === "byMovieBranch" || mode === "daily" || mode === "monthly") && (
                    <>
                        {currentUser.role !== "manager" && (
                            <label className="statistic-branch-label">
                                {t("statistics.branch")}:
                                <select
                                    value={branchId}
                                    onChange={e => setBranchId(e.target.value)}
                                    className="statistic-branch-select"
                                    disabled={loading}
                                >
                                    <option value="">{t("statistics.allBranches")}</option>
                                    {branches.map(b => (
                                        <option key={b.branchId} value={b.branchId}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}

                        {currentUser.role === "manager" && (
                            <label className="statistic-branch-label">
                                {t("statistics.branch")}: <b>{branches.find(b => b.branchId.toString() === branchId)?.name || t("statistics.undetermined")}</b>
                            </label>
                        )}


                        <label className="statistic-movie-label">
                            {t("statistics.movie")}:
                            <select value={movieId} onChange={e => setMovieId(e.target.value)} className="statistic-movie-select">
                                <option value="">{t("statistics.allMovies")}</option>
                                {movies.map(m => (
                                    <option key={m.movieId} value={m.movieId}>
                                        {m.title}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </>
                )}
            </div>

            {loading && <p className="statistic-loading">{t("statistics.loadingData")}</p>}
            {error && <p className="statistic-error">{error}</p>}

            {!loading && !error && (
                <>
                    <Bar
                        data={chartData}
                        options={{
                            responsive: true,
                            plugins: { legend: { display: true } },
                            scales: { x: { ticks: { maxRotation: 90, minRotation: 45 } } },
                        }}
                        className="statistic-chart"
                    />

                    <table className="statistic-revenue-table">
                        <thead>
                        <tr>
                            <th>STT</th>
                            <th>{mode === "daily" ? t("statistics.day") : mode === "monthly" ? t("statistics.monthLabel") : mode === "yearly" ? t("statistics.year") : t("statistics.movieBranch")}</th>
                            <th>{t("statistics.ticketsSold")}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan={3}>{t("common.noData")}</td>
                            </tr>
                        ) : (
                            data.map((item, idx) => (
                                <tr key={idx}>
                                    <td>{idx + 1}</td>
                                    <td>
                                        {mode === "daily"
                                            ? item.Date
                                            : mode === "monthly"
                                                ? `${t("statistics.monthLabel")} ${item.Month}`
                                                : mode === "yearly"
                                                    ? item.Year
                                                    : `${item.MovieTitle} - ${item.BranchName}`}
                                    </td>
                                    <td>{(item.TotalTickets || 0).toLocaleString()}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );

}