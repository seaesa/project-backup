import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { useParams, useNavigate } from "react-router-dom";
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
import '../style/Statistic.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_BASE_URL = "http://localhost:8080";

export default function StatisticPage({currentUser}) {
    const { t } = useTranslation();
    const { type } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [data, setData] = useState(null);
    const [revenueMode, setRevenueMode] = useState("daily");
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth() + 1);

    const [totalMembers, setTotalMembers] = useState(0);
    const [topMembers, setTopMembers] = useState([]);
    const [search, setSearch] = useState("");

    const [todayRevenue, setTodayRevenue] = useState(null);
    const [todayTransactions, setTodayTransactions] = useState([]);
    const [todayTicketTransactions, setTodayTicketTransactions] = useState([]);

    // Danh sách chi nhánh và phim lấy từ database
    const [branches, setBranches] = useState([]);
    const [movies, setMovies] = useState([]);

    // Bộ lọc branch và movie (để select value kiểu string)
    const [branchId, setBranchId] = useState(""); // "" = Tất cả
    const [movieId, setMovieId] = useState("");

    // Bộ lọc thời gian cho revenueByMovieBranch
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const parseOrNull = (val) => {
        const n = Number(val);
        return isNaN(n) ? null : n;
    };


    useEffect(() => {
        if (!currentUser) return;

        if (currentUser.role === "manager" && currentUser.branchId) {
            setBranchId(currentUser.branchId.toString());
        } else if (currentUser.role === "admin") {
            setBranchId(""); // admin chọn chi nhánh hoặc để trống
        }
    }, [currentUser]);

    // Lấy danh sách chi nhánh và phim từ backend
    useEffect(() => {
        axios
            .get(`${API_BASE_URL}/api/branches`)
            .then((res) => {
                const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data.data)
                        ? res.data.data
                        : [];
                setBranches(
                    list.map((b) => ({
                        branchId: b.branchId ?? b.BranchID ?? b.id,
                        name: b.name ?? b.Name ?? b.nameBranch ?? "[Unknown]",
                    }))
                );
            })
            .catch(() => setBranches([]));

        axios
            .get(`${API_BASE_URL}/api/statistics/movies-for-statistic`)
            .then((res) => {
                const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data.data)
                        ? res.data.data
                        : [];
                // Đọc đúng bạn trả về các object có trường movieId, title,...
                setMovies(
                    list.map((m) => ({
                        movieId: m.movieId,
                        title: m.title,
                    }))
                );
            })
            .catch(() => setMovies([]));
    }, []);

    // Hàm tạo dãy số liên tiếp từ start đến end
    const rangeArray = (start, end) => {
        const arr = [];
        for (let i = start; i <= end; i++) arr.push(i);
        return arr;
    };

    const filteredTodayTransactions = useMemo(() => {
        if (!todayTransactions || todayTransactions.length === 0) return [];

        if (currentUser.role === "manager" && currentUser.branchId) {
            const managerBranchName = branches.find(
                b => b.branchId.toString() === currentUser.branchId.toString())?.name;
            return todayTransactions.filter(
                t => t.BranchID?.toString() === currentUser.branchId.toString() || t.BranchName === managerBranchName
            );
        }

        if (branchId) {
            const selectedBranchName = branches.find(b => b.branchId.toString() === branchId)?.name;
            return todayTransactions.filter(
                t => t.BranchID?.toString() === branchId || t.BranchName === selectedBranchName
            );
        }

        return todayTransactions; // admin toàn quyền xem tất cả nếu không chọn chi nhánh
    }, [todayTransactions, currentUser, branches, branchId]);



    // Lấy 4 năm gần nhất
    const getFourYears = () => {
        const currentYear = new Date().getFullYear();
        return rangeArray(currentYear - 3, currentYear);
    };

    // Tạo dữ liệu chart với đủ cột theo mode, bù giá trị 0 cho thiếu
    const createChartData = React.useCallback(() => {
        if (!data) {
            return {
                labels: [],
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: [],
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        }

        if (revenueMode === "daily") {
            const days = rangeArray(1, 30);
            const dataMap = {};
            data.forEach((item) => {
                let dayNum = null;
                if (item.Date) {
                    const parts = item.Date.split("-");
                    dayNum = Number(parts[2]) || Number(item.Date);
                }
                if (dayNum !== null) {
                    dataMap[dayNum] = item.TotalRevenue;
                }
            });
            const dataSet = days.map((d) => dataMap[d] || 0);
            return {
                labels: days.map(String),
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: dataSet,
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        } else if (revenueMode === "monthly") {
            const months = rangeArray(1, 12);
            const dataMap = {};
            data.forEach((item) => {
                if (item.Month) {
                    dataMap[Number(item.Month)] = item.TotalRevenue;
                }
            });
            const dataSet = months.map((m) => dataMap[m] || 0);
            return {
                labels: months.map((m) => `${t("statistics.monthLabel")} ${m}`),
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: dataSet,
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        } else if (revenueMode === "yearly") {
            const years = getFourYears();
            const dataMap = {};
            data.forEach((item) => {
                if (item.Year) {
                    dataMap[Number(item.Year)] = item.TotalRevenue;
                }
            });
            const dataSet = years.map((y) => dataMap[y] || 0);
            return {
                labels: years.map(String),
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: dataSet,
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        } else if (revenueMode === "revenueByMovieBranch") {
            const labels = data.map(
                (item) => `${item.MovieTitle || t("common.unknown")} - ${item.BranchName || t("common.unknown")}`
            );
            const dataSet = data.map((item) => item.TotalRevenue || 0);
            return {
                labels: labels,
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: dataSet,
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        } else {
            return {
                labels: data.map((_, idx) => idx + 1),
                datasets: [
                    {
                        label: t("statistics.revenue"),
                        data: data.map((d) => d.TotalRevenue),
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                    },
                ],
            };
        }
    }, [data, revenueMode, t]);

    const chartDataRevenueMode = createChartData();

    useEffect(() => {
        if (type !== "revenue") return;
        setLoading(true);
        setError(null);

        let url = "";

        if (revenueMode === "daily") {
            url = `${API_BASE_URL}/api/statistics/total-revenue-chain-daily-in-month?year=${year}&month=${month}`;
            if (branchId) url += `&branchId=${parseOrNull(branchId)}`;
            if (movieId) url += `&movieId=${parseOrNull(movieId)}`;
        } else if (revenueMode === "monthly") {
            url = `${API_BASE_URL}/api/statistics/total-revenue-chain-monthly?year=${year}`;
            if (branchId) url += `&branchId=${parseOrNull(branchId)}`;
            if (movieId) url += `&movieId=${parseOrNull(movieId)}`;
        } else if (revenueMode === "yearly") {
            url = `${API_BASE_URL}/api/statistics/total-revenue-chain-yearly`;
            const params = [];
            if (branchId) params.push(`branchId=${parseOrNull(branchId)}`);
            if (movieId) params.push(`movieId=${parseOrNull(movieId)}`);
            if (params.length > 0) url += `?${params.join("&")}`;
        } else if (revenueMode === "revenueByMovieBranch") {
            const params = new URLSearchParams();
            if (branchId) params.append("branchId", parseOrNull(branchId));
            if (movieId) params.append("movieId", parseOrNull(movieId));
            if (startDate) params.append("startDate", startDate);
            if (endDate) params.append("endDate", endDate);
            url = `${API_BASE_URL}/api/statistics/revenue?${params.toString()}`;
        }

        axios
            .get(url, { withCredentials: true })
            .then((res) => {
                setData(res.data);
                setError(null);
            })
            .catch(() => {
                setError(t("statistics.cannotLoadStatistics"));
                setData(null);
            })
            .finally(() => setLoading(false));

        // **BỎ PHẦN GỌI today-revenue Ở ĐÂY ĐI**
    }, [
        type,
        revenueMode,
        year,
        month,
        branchId,
        movieId,
        startDate,
        endDate,
        t,
    ]);


    useEffect(() => {
        if (type !== "members") return;

        setLoading(true);

        // Lấy tổng số thành viên
        axios
            .get(`${API_BASE_URL}/api/statistics/total-members`, { withCredentials: true })
            .then((res) => setTotalMembers(res.data.TotalMembers ?? 0))
            .catch(() => setTotalMembers(0));

        // Lấy danh sách thành viên top
        axios
            .get(`${API_BASE_URL}/api/statistics/top-members`, { withCredentials: true })
            .then((res) => setTopMembers(res.data ?? []))
            .catch(() => setTopMembers([]))
            .finally(() => setLoading(false));
    }, [type]);

    const filteredMembers = useMemo(() => {
        return topMembers.filter((m) =>
            (m.FullName ?? m.fullName ?? "").toLowerCase().includes(search.toLowerCase())
        );
    }, [topMembers, search]);

    useEffect(() => {
        if (!currentUser) return;

        const params = new URLSearchParams();

        if (currentUser.role === "manager" && currentUser.branchId) {
            params.append("branchId", currentUser.branchId);
        } else if (currentUser.role === "admin" && branchId) {
            params.append("branchId", branchId);
        }

        axios.get(`${API_BASE_URL}/api/statistics/today-revenue?${params.toString()}`, { withCredentials: true })
            .then(res => setTodayRevenue(res.data))
            .catch(() => setTodayRevenue(null));

        axios.get(`${API_BASE_URL}/api/statistics/today-transactions?${params.toString()}`, { withCredentials: true })
            .then(res => setTodayTransactions(res.data || []))
            .catch(() => setTodayTransactions([]));
    }, [currentUser, branchId]);



    return (
        <div className="statistic-container">
            <button onClick={() => navigate("/dashboard")} className="statistic-back-button">
                ← {t("common.backToDashboard")}
            </button>

            {error && <p className="statistic-error">{error}</p>}

            {type === "revenue" && (
                <>
                    <h2 className="statistic-title">{t("statistics.revenueStatistics")}</h2>

                    <div className="statistic-today-revenue">
                        <h3 className="statistic-today-title">{t("statistics.todayRevenue")}</h3>
                        {todayRevenue && todayRevenue.TotalRevenue !== undefined ? (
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
                                <p className="statistic-today-amount">{todayRevenue.TotalRevenue.toLocaleString()} VNĐ</p>
                                <p className="statistic-today-tickets">{t("statistics.ticketsSold")}: {todayRevenue.TotalTicketsSold}</p>
                            </>
                        ) : (
                            <p className="statistic-no-data">{t("statistics.noRevenueData")}</p>
                        )}
                    </div>

                    <div className="statistic-transactions">
                        <h4 className="statistic-transactions-title">{t("statistics.todayTransactionHistory")}</h4>
                        {todayTransactions.length === 0 ? (
                            <p className="statistic-no-transactions">{t("statistics.noTransactions")}</p>
                        ) : (
                            <table className="statistic-transactions-table">
                                <thead>
                                <tr>
                                    <th>{t("statistics.ticketCode")}</th>
                                    <th>{t("statistics.customer")}</th>
                                    <th>{t("statistics.movie")}</th>
                                    <th>{t("statistics.branch")}</th>
                                    <th>{t("statistics.value")}</th>
                                    <th>{t("statistics.time")}</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredTodayTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6}>{t("statistics.noTransactions")}</td>
                                    </tr>
                                ) : (
                                    filteredTodayTransactions.map(t => (
                                        <tr key={t.TicketID}>
                                            <td>{t.TicketID}</td>
                                            <td>{t.FullName}</td>
                                            <td>{t.MovieTitle}</td>
                                            <td>{t.BranchName}</td>
                                            <td>{t.TotalPrice.toLocaleString()} VNĐ</td>
                                            <td>{t.CreatedAt}</td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="statistic-filters">
                        <label className="statistic-mode-label">
                            {t("statistics.statisticsMode")}:
                            <select
                                value={revenueMode}
                                onChange={(e) => setRevenueMode(e.target.value)}
                                className="statistic-mode-select"
                            >
                                <option value="daily">{t("statistics.dailyInMonth")}</option>
                                <option value="monthly">{t("statistics.monthlyInYear")}</option>
                                <option value="yearly">{t("statistics.yearlyLast4Years")}</option>
                                <option value="revenueByMovieBranch">{t("statistics.byMovieBranch")}</option>
                            </select>
                        </label>

                        {(revenueMode === "daily" || revenueMode === "monthly") && (
                            <div className="statistic-date-filters">
                                {revenueMode === "daily" && (
                                    <label className="statistic-month-label">
                                        {t("statistics.month")}:
                                        <input
                                            type="number"
                                            min={1}
                                            max={12}
                                            value={month}
                                            onChange={(e) => setMonth(parseInt(e.target.value) || 1)}
                                            disabled={loading}
                                            className="statistic-month-input"
                                        />
                                    </label>
                                )}
                                <label className="statistic-year-label">
                                    {t("statistics.year")}:
                                    <input
                                        type="number"
                                        value={year}
                                        onChange={(e) =>
                                            setYear(
                                                parseInt(e.target.value) || new Date().getFullYear()
                                            )
                                        }
                                        disabled={loading}
                                        className="statistic-year-input"
                                    />
                                </label>
                            </div>
                        )}

                        {revenueMode === "revenueByMovieBranch" && (
                            <div className="statistic-movie-branch-filters">
                                {currentUser.role !== "manager" && (
                                    <label className="statistic-branch-label">
                                        {t("statistics.branch")}:
                                        <select
                                            value={branchId}
                                            onChange={(e) => setBranchId(e.target.value)}
                                            disabled={loading}
                                            className="statistic-branch-select"
                                        >
                                            <option value="">{t("statistics.allBranches")}</option>
                                            {branches.map((branch) => (
                                                <option key={branch.branchId} value={branch.branchId}>
                                                    {branch.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                )}

                                {currentUser.role === "manager" && (
                                    <label className="statistic-branch-label">
                                        {t("statistics.branch")}:{" "}
                                        <b>
                                            {branches.find(
                                                (b) => b.branchId.toString() === branchId
                                            )?.name || t("statistics.undetermined")}
                                        </b>
                                    </label>
                                )}

                                <label className="statistic-start-date-label">
                                    {t("statistics.startDate")}:
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        disabled={loading}
                                        className="statistic-start-date-input"
                                    />
                                </label>

                                <label className="statistic-end-date-label">
                                    {t("statistics.endDate")}:
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        disabled={loading}
                                        className="statistic-end-date-input"
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <p className="statistic-loading">{t("statistics.loadingStatistics")}</p>
                    ) : (
                        <>
                            {revenueMode !== "revenueByMovieBranch" && (
                                <>
                                    <Bar
                                        data={chartDataRevenueMode}
                                        options={{
                                            responsive: true,
                                            plugins: { legend: { display: false } },
                                        }}
                                        className="statistic-chart"
                                    />
                                    <table className="statistic-revenue-table">
                                        <thead>
                                        <tr>
                                            <th>STT</th>
                                            <th>
                                                {revenueMode === "daily"
                                                    ? t("statistics.day")
                                                    : revenueMode === "monthly"
                                                        ? t("statistics.monthLabel")
                                                        : t("statistics.year")}
                                            </th>
                                            <th>{t("statistics.revenue")}</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {data &&
                                            data.map((d, index) => (
                                                <tr key={index}>
                                                    <td>{index + 1}</td>
                                                    <td>
                                                        {revenueMode === "daily"
                                                            ? d.Date
                                                            : revenueMode === "monthly"
                                                                ? `${t("statistics.monthLabel")} ${d.Month}`
                                                                : d.Year}
                                                    </td>
                                                    <td>{d.TotalRevenue.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </>
                            )}

                            {revenueMode === "revenueByMovieBranch" && data && (
                                <>
                                    <Bar
                                        data={{
                                            labels: data.map(
                                                (item) =>
                                                    `${item.MovieTitle || t("common.unknown")} - ${
                                                        item.BranchName || t("common.unknown")
                                                    }`
                                            ),
                                            datasets: [
                                                {
                                                    label: t("statistics.revenue"),
                                                    data: data.map((item) => item.TotalRevenue || 0),
                                                    backgroundColor: "rgba(75, 192, 192, 0.6)",
                                                },
                                            ],
                                        }}
                                        options={{
                                            responsive: true,
                                            plugins: { legend: { display: false } },
                                            scales: { x: { ticks: { maxRotation: 90, minRotation: 45 } } },
                                        }}
                                        className="statistic-movie-branch-chart"
                                    />

                                    <table className="statistic-movie-branch-table">
                                        <thead>
                                        <tr>
                                            <th>STT</th>
                                            <th>{t("statistics.movie")}</th>
                                            <th>{t("statistics.branch")}</th>
                                            <th>{t("statistics.ticketsSoldCount")}</th>
                                            <th>{t("statistics.revenue")}</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {data.map((d, index) => (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{d.MovieTitle}</td>
                                                <td>{d.BranchName}</td>
                                                <td>{d.TotalTickets}</td>
                                                <td>{d.TotalRevenue.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </>
                            )}
                        </>
                    )}
                </>
            )}

            {type === "members" && (
                <>
                    <h2 className="statistic-members-title">{t("statistics.members")}</h2>
                    {loading ? (
                        <p className="statistic-loading">{t("statistics.loadingStatistics")}</p>
                    ) : (
                        <>
                            <p className="statistic-total-members">{t("statistics.totalMembers")}: {totalMembers}</p>
                            <input
                                type="text"
                                placeholder={t("statistics.searchMembers")}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                disabled={loading}
                                className="statistic-search-input"
                            />
                            <table className="statistic-members-table">
                                <thead>
                                <tr>
                                    <th>{t("statistics.rank")}</th>
                                    <th>{t("statistics.memberName")}</th>
                                    <th>{t("statistics.points")}</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredMembers.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="statistic-no-members">
                                            {t("statistics.noMembersFound")}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMembers.map((m, index) => (
                                        <tr key={m.AccountID ?? m.accountId ?? index}>
                                            <td>{index + 1}</td>
                                            <td>{m.FullName ?? m.fullName ?? t("statistics.unknownName")}</td>
                                            <td>{m.Points ?? m.points ?? 0}</td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        </>
                    )}
                </>
            )}
        </div>
    );
}
