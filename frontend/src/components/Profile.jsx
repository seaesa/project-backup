import React, { useState, useEffect } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import {
    Shield,
    Users,
    CheckCircle,
    User,
    Edit,
    Save,
    X,
    Loader,
    Check,
    AlertTriangle,
    Mail,
    Phone,
    Calendar,
    MapPin,
    Armchair,
    DollarSign,
    Star,
} from "lucide-react";
import "../style/ProfilePage.css";
import { useNavigate } from "react-router-dom";

export default function ProfilePage({currentUser}) {
    const { t } = useTranslation();
    const API_BASE_URL = "http://localhost:8080";
    const [isEditing, setIsEditing] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [userSession, setUserSession] = useState(null);
    const [activeTab, setActiveTab] = useState("personalInfo");
    const [isPasswordEmpty, setIsPasswordEmpty] = useState(false);
    const [userInfo, setUserInfo] = useState({
        fullName: "",
        email: "",
        phone: "",
        birthDate: "",
        address: "",
        membershipLevel: "",
        loyaltyPoints: 0,
        role: "",
        accountId: null
    });
    const [editForm, setEditForm] = useState(userInfo);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [formErrors, setFormErrors] = useState({
        fullName: "",
        phone: "",
        birthDate: "",
        address: "",
    });
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [workHistory, setWorkHistory] = useState([]);
    const [ticketHistory, setTicketHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isMember, setIsMember] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const filteredTickets = ticketHistory.filter((history) => history.status !== "Pending");
    const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
    const paginatedTickets = filteredTickets.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [loyaltyHistory, setLoyaltyHistory] = useState([]);

    const [loyaltyCurrentPage, setLoyaltyCurrentPage] = useState(1);
    const loyaltyItemsPerPage = 5; // Consistent with ticket history pagination
    const loyaltyTotalPages = Math.ceil(loyaltyHistory.length / loyaltyItemsPerPage);
    const paginatedLoyaltyHistory = loyaltyHistory
        .slice()
        .reverse()
        .slice(
            (loyaltyCurrentPage - 1) * loyaltyItemsPerPage,
            loyaltyCurrentPage * loyaltyItemsPerPage
        );

    const fetchLoyaltyHistory = async () => {
        if (userInfo.accountId && isMember) {
            setIsLoading(true);
            try {
                const token = localStorage.getItem("userToken");
                const response = await axios.get(
                    `http://localhost:8080/api/v1/payments/loyalty-history/account/${userInfo.accountId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setLoyaltyHistory(response.data);
            } catch (error) {
                console.error("Lỗi khi lấy lịch sử điểm thưởng:", error);
                setErrorMessage(
                    error.response?.data?.message || "Không thể tải lịch sử điểm thưởng. Vui lòng thử lại sau."
                );
            } finally {
                setIsLoading(false);
            }
        }
    };




    const openDetailModal = (ticket) => {
        setSelectedTicket(ticket); // Truyền toàn bộ ticket thay vì chỉ ticketId
        setShowDetailModal(true);
    };

    const closeDetailModal = () => {
        setSelectedTicket(null);
        setShowDetailModal(false);
    };

    const TicketDetailModal = ({ visible, onClose, ticket }) => {
        if (!visible || !ticket) return null;

        const seatsDisplay = Array.isArray(ticket.seats) ? ticket.seats.join(", ") : ticket.seatNumber || ticket.seatId || "-";

        return (
            <div className="profile-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="ticket-detail-title">
                <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
                    <header className="profile-modal-header">
                        <h3 id="ticket-detail-title" className="modal-title">{t("profile.modal.ticketDetails")}</h3>
                        <button className="close-button" onClick={onClose} aria-label={t("profile.modal.close")}>×</button>
                    </header>
                    <section className="ticket-info">
                        <dl>
                            <dt>{t("profile.ticketHistory.customerName")}:</dt>
                            <dd>{ticket.customer || ticket.fullName || "-"}</dd>
                            <dt>{t("profile.ticketHistory.phoneNumber")}:</dt>
                            <dd>{ticket.phoneNumber || "-"}</dd>
                            <dt>{t("profile.ticketHistory.ticketCode")}:</dt>
                            <dd>{ticket.transactionId || "-"}</dd>
                            <dt>{t("profile.ticketHistory.seat")}:</dt>
                            <dd>{seatsDisplay}</dd>
                            <dt>{t("profile.ticketHistory.movie")}:</dt>
                            <dd>{ticket.movieTitle || ticket.movie || "-"}</dd>
                            <dt>{t("profile.ticketHistory.showTime")}:</dt>
                            <dd>
                                {ticket.showDateTime
                                    ? new Date(ticket.showDateTime).toLocaleString("vi-VN", {
                                        year: "numeric",
                                        month: "2-digit",
                                        day: "2-digit",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })
                                    : "-"}
                            </dd>

                            <dt>{t("profile.ticketHistory.auditorium")}:</dt>
                            <dd>{ticket.auditoriumName || "-"}</dd>
                            <dt>{t("profile.ticketHistory.status")}:</dt>
                            <dd>{mapStatusToVietnamese(ticket.status) || "-"}</dd>
                            <dt>{t("profile.ticketHistory.bookingDateTime")}:</dt>
                            <dd>{ticket.createdAt || ticket.time || "-"}</dd>
                        </dl>
                    </section>
                </div>
            </div>
        );
    };

    // Hàm ánh xạ trạng thái sang tiếng Việt
    const mapStatusToVietnamese = (status) => {
        switch (status) {
            case "Confirmed":
                return t("profile.ticketStatus.confirmed");
            case "PAID":
                return t("profile.ticketStatus.paid");
            case "Pending":
                return t("profile.ticketStatus.pending"); // Dù không hiển thị, giữ để rõ ràng
            case "Cancelled":
                return t("profile.ticketStatus.cancelled");
            default:
                return status; // Giữ nguyên nếu trạng thái không xác định
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("userToken");
        const sessionData = localStorage.getItem("userSession");

        if (!token || !sessionData) {
            console.error("Thiếu token hoặc sessionData");
            alert(t("profile.errors.loginRequired"));
            window.location.href = "/login";
            return;
        }

        let session;
        try {
            session = JSON.parse(sessionData);
            setUserSession(session);
        } catch (error) {
            console.error("Lỗi khi parse userSession:", error);
            alert(t("profile.errors.sessionNotFound"));
            window.location.href = "/login";
            return;
        }

        const fetchUserInfo = async () => {
            try {
                const accountResponse = await axios.get("http://localhost:8080/api/accounts/profile", {
                    params: { email: session.email },
                    headers: { Authorization: `Bearer ${token}` },
                });

                const account = accountResponse.data;

                let membershipData = null;
                let isMember = false;
                try {
                    const membershipResponse = await axios.get(
                        `http://localhost:8080/api/memberships/account/${account.accountId}`,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    membershipData = membershipResponse.data;
                    isMember = true;
                } catch (membershipError) {
                    console.warn("Không tìm thấy membership:", membershipError);
                }

                const userData = {
                    fullName: account.fullName || t("profile.notProvided"),
                    email: account.email || t("profile.notProvided"),
                    phone: account.phoneNumber || t("profile.notProvided"),
                    birthDate: account.birthDate || "",
                    address: account.address || t("profile.notProvided"),
                    membershipLevel: isMember ? membershipData.membershipLevel : t("profile.role"),
                    loyaltyPoints: isMember ? membershipData.loyaltyPoints : 0,
                    role: account.role?.roleName.toLowerCase() || "user",
                    accountId: account.accountId
                };

                setUserInfo(userData);
                setEditForm({
                    fullName: account.fullName || "",
                    email: account.email || "",
                    phone: account.phoneNumber || "",
                    birthDate: account.birthDate || "",
                    address: account.address || "",
                });
                setIsMember(isMember);
                setIsPasswordEmpty(!account.password || account.password === "");
            } catch (error) {
                console.error("Lỗi khi lấy thông tin tài khoản:", error);
                alert(t("profile.errors.cannotLoadAccount") + (error.response?.data?.error || error.message));
                window.location.href = "/login";
            }
        };

        const fetchTicketHistory = async () => {
            if (userInfo.role === "user" && userInfo.accountId) {
                setIsLoading(true);
                try {
                    const response = await axios.get(`http://localhost:8080/api/v1/tickets/ticket-history/${userInfo.accountId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const sortedTicketHistory = response.data.sort((a, b) => {
                        return new Date(b.createdAt) - new Date(a.createdAt);
                    });
                    setTicketHistory(sortedTicketHistory);
                } catch (error) {
                    console.error("Lỗi khi lấy lịch sử vé:", error);
                    setErrorMessage(
                        error.response?.data?.error || "Không thể tải lịch sử vé. Vui lòng thử lại sau."
                    );
                } finally {
                    setIsLoading(false);
                }
            }
        };

        const fetchWorkHistory = async () => {
            if (userInfo.role !== "user") {
                setIsLoading(true);
                try {
                    const response = await axios.get("http://localhost:8080/api/accounts/work-history", {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const sortedWorkHistory = response.data.sort((a, b) => {
                        return new Date(b.timestamp) - new Date(a.timestamp);
                    });
                    setWorkHistory(sortedWorkHistory);
                } catch (error) {
                    console.error("Lỗi khi lấy lịch sử công việc:", error);
                    setErrorMessage(
                        error.response?.data?.error || "Không thể tải lịch sử công việc. Vui lòng thử lại sau."
                    );
                } finally {
                    setIsLoading(false);
                }
            }
        };

        fetchUserInfo();
        fetchTicketHistory();
        fetchWorkHistory();
        fetchLoyaltyHistory();
    }, [userInfo.role, userInfo.accountId, refreshTrigger]);

    const handleSave = async () => {
        const newErrors = { fullName: "", phone: "", birthDate: "", address: "" };
        let hasError = false;

        if (!editForm.fullName) {
            newErrors.fullName = t("profile.errors.fullNameRequired");
            hasError = true;
        }
        if (!editForm.birthDate) {
            newErrors.birthDate = t("profile.errors.birthDateRequired");
            hasError = true;
        }
        if (!editForm.address) {
            newErrors.address = t("profile.errors.addressRequired");
            hasError = true;
        }
        if (editForm.phone && !/^\+?[0-9]\d{1,14}$/.test(editForm.phone)) {
            newErrors.phone = t("profile.errors.invalidPhone");
            hasError = true;
        }

        if (hasError) {
            setFormErrors(newErrors);
            setErrorMessage(t("profile.errors.fillRequiredFields"));
            setSuccessMessage("");
            return;
        }

        const hasChanges =
            editForm.fullName !== userInfo.fullName ||
            editForm.birthDate !== userInfo.birthDate ||
            editForm.address !== userInfo.address ||
            (!userInfo.phone || userInfo.phone === t("profile.notProvided")) && editForm.phone !== userInfo.phone;

        if (!hasChanges) {
            setErrorMessage(t("profile.errors.noChanges"));
            setSuccessMessage("");
            setIsEditing(false);
            return;
        }

        try {
            const payload = {
                fullName: editForm.fullName,
                birthDate: editForm.birthDate,
                address: editForm.address,
            };

            if (!userInfo.phone || userInfo.phone === t("profile.notProvided")) {
                payload.phoneNumber = editForm.phone || "";
            }

            const response = await axios.put(
                "http://localhost:8080/api/accounts/profile",
                payload,
                { headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` } }
            );

                            setUserInfo({
                    ...userInfo,
                    fullName: editForm.fullName,
                    phone: editForm.phone || t("profile.notProvided"),
                    birthDate: editForm.birthDate,
                    address: editForm.address,
                });

            setFormErrors({ fullName: "", phone: "", birthDate: "", address: "" });
            setErrorMessage("");
            setSuccessMessage(response.data.message || t("profile.success.updateSuccess"));

            setTimeout(() => {
                setIsEditing(false);
                setSuccessMessage("");
            }, 1500);
        } catch (error) {
            let errorMsg = t("profile.errors.updateFailed");
            const newErrors = { fullName: "", phone: "", birthDate: "", address: "" };

            if (error.response?.data?.error) {
                errorMsg = error.response.data.error;
            } else if (error.response?.data?.errors) {
                error.response.data.errors.forEach((err) => {
                    if (err.field === "fullName") newErrors.fullName = err.defaultMessage;
                    if (err.field === "phoneNumber") newErrors.phone = err.defaultMessage;
                    if (err.field === "birthDate") newErrors.birthDate = err.defaultMessage;
                    if (err.field === "address") newErrors.address = err.defaultMessage;
                });
            } else {
                errorMsg = error.message;
            }

            setFormErrors(newErrors);
            setErrorMessage(errorMsg);
            setSuccessMessage("");
        }
    };

    const handleCancel = () => {
        setEditForm({
            fullName: userInfo.fullName,
            email: userInfo.email,
            phone: userInfo.phone,
            birthDate: userInfo.birthDate,
            address: userInfo.address,
        });
        setIsEditing(false);
        setFormErrors({ fullName: "", phone: "", birthDate: "", address: "" });
        setErrorMessage("");
        setSuccessMessage("");
    };

    const handlePasswordChange = (e) => {
        setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
        setErrorMessage("");
    };

    const handlePasswordSubmit = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setErrorMessage(t("profile.errors.passwordMismatch"));
            return;
        }

        if (!isPasswordEmpty && !passwordForm.currentPassword) {
            setErrorMessage(t("profile.errors.currentPasswordRequired"));
            return;
        }

        if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
            setErrorMessage(t("profile.errors.passwordTooShort"));
            return;
        }

        try {
            const token = localStorage.getItem("userToken");
            await axios.post(
                "http://localhost:8080/api/accounts/change-password",
                {
                    currentPassword: isPasswordEmpty ? "" : passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                    confirmPassword: passwordForm.confirmPassword,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            alert(t("profile.success.passwordChangeSuccess"));
            setIsChangingPassword(false);
            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
            setIsPasswordEmpty(false);
            setErrorMessage("");
            setRefreshTrigger(prev => prev + 1);
        } catch (error) {
            console.error("Lỗi khi đổi mật khẩu:", error);
            setErrorMessage(error.response?.data || error.message);
        }
    };

    const handlePasswordCancel = () => {
        setIsChangingPassword(false);
        setPasswordForm({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
        setErrorMessage("");
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case "admin":
                return <Shield className="role-icon-svg" />;
            case "manager":
                return <Users className="role-icon-svg" />;
            case "staff":
                return <CheckCircle className="role-icon-svg" />;
            default:
                return <User className="role-icon-svg" />;
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case "admin":
                return "role-admin";
            case "manager":
                return "role-manager";
            case "staff":
                return "role-staff";
            default:
                return "role-user";
        }
    };

    const getPermissions = (role) => {
        switch (role) {
            case "admin":
                return t("profile.permissions.adminPermissions", { returnObjects: true });
            case "manager":
                return t("profile.permissions.managerPermissions", { returnObjects: true });
            case "staff":
                return t("profile.permissions.staffPermissions", { returnObjects: true });
            default:
                return t("profile.permissions.userPermissions", { returnObjects: true });
        }
    };

    const getPageNumbers = (totalPages, currentPage) => {
        const pages = [];

        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                pages.push(1, 2, 3, 4, "...", totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
            }
        }

        return pages;
    };

    return (
        <div className="profile-page">
            <div className="container">
                <div className="profile-container">
                    <div className="profile-card">
                        <div className="profile-card-content">
                            <div className="profile-header">
                                <div className={`role-icon ${getRoleColor(userInfo.role)}`}>
                                    {getRoleIcon(userInfo.role)}
                                </div>
                                <div className="profile-info">
                                    <h1 className="profile-name">{userInfo.fullName}</h1>
                                    <div className="profile-details">
                                        {userInfo.role === "user" ? (
                                            <>
                                                <div className="profile-badge badge-membership">
                                                    {userInfo.membershipLevel}
                                                </div>
                                                <div className="loyalty-points">
                                                    <Star className="icon-sm" />
                                                    <span>{userInfo.loyaltyPoints.toLocaleString()} {t("profile.loyalty.pointsGained")}</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className={`profile-badge ${getRoleColor(userInfo.role)}`}>
                                                {userInfo.role}
                                            </div>
                                        )}
                                    </div>
                                    <p className="profile-email">{userInfo.email}</p>
                                    {userSession && (
                                        <p className="login-time">
                                            {t("profile.loginTime")}: {new Date(userSession.loginTime).toLocaleString("vi-VN")}
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() => setIsEditing(!isEditing)}
                                    className="edit-btn"
                                >
                                    <Edit className="icon-sm" /> {t("profile.edit")}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="profile-tabs">
                        <div className="profile-tabs-list">
                            <button
                                className={`tab-trigger ${activeTab === "personalInfo" ? "active" : ""}`}
                                onClick={() => setActiveTab("personalInfo")}
                            >
                                {t("profile.tabs.personalInfo")}
                            </button>
                            <button
                                className={`tab-trigger ${activeTab === "history" ? "active" : ""}`}
                                onClick={() => setActiveTab("history")}
                            >
                                {userInfo.role === "user" ? t("profile.tabs.history") : t("profile.tabs.workHistory")}
                            </button>
                            <button
                                className={`tab-trigger ${activeTab === "permissions" ? "active" : ""}`}
                                onClick={() => setActiveTab("permissions")}
                            >
                                {userInfo.role === "user" ? t("profile.tabs.loyalty") : t("profile.tabs.permissions")}
                            </button>
                            <button
                                className={`tab-trigger ${activeTab === "settings" ? "active" : ""}`}
                                onClick={() => setActiveTab("settings")}
                            >
                                {t("profile.tabs.settings")}
                            </button>
                        </div>

                        {activeTab === "personalInfo" && (
                            <div className="profile-tab-content active">
                                <div className="profile-card">
                                    <div className="profile-card-header">
                                        <h2>{t("profile.personalInfo")}</h2>
                                    </div>
                                    <div className="profile-card-content">
                                        {isEditing ? (
                                            <div className="edit-form">
                                                {successMessage && (
                                                    <div className="success-message">
                                                        <Check className="icon-sm" />
                                                        {successMessage}
                                                    </div>
                                                )}
                                                {errorMessage && (
                                                    <div className="error-message">
                                                        <AlertTriangle className="icon-sm" />
                                                        {errorMessage}
                                                    </div>
                                                )}
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.fullName")}</label>
                                                    <input
                                                        name="fullName"
                                                        value={editForm.fullName}
                                                        onChange={(e) =>
                                                            setEditForm({ ...editForm, fullName: e.target.value })
                                                        }
                                                        className="form-input"
                                                    />
                                                    {formErrors.fullName && (
                                                        <p className="form-error">{formErrors.fullName}</p>
                                                    )}
                                                </div>
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.email")}</label>
                                                    <input
                                                        name="email"
                                                        value={editForm.email}
                                                        onChange={(e) =>
                                                            setEditForm({ ...editForm, email: e.target.value })
                                                        }
                                                        disabled={userInfo.email && userInfo.email !== t("profile.notProvided")}
                                                        className={`form-input ${userInfo.email && userInfo.email !== t("profile.notProvided") ? "disabled" : ""}`}
                                                    />
                                                    {userInfo.email && userInfo.email !== t("profile.notProvided") && (
                                                        <p className="form-hint">{t("profile.hints.emailCannotChange")}</p>
                                                    )}
                                                </div>
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.phone")}</label>
                                                    <input
                                                        name="phone"
                                                        value={editForm.phone}
                                                        onChange={(e) =>
                                                            setEditForm({ ...editForm, phone: e.target.value })
                                                        }
                                                        disabled={userInfo.phone && userInfo.phone !== t("profile.notProvided")}
                                                        className={`form-input ${userInfo.phone && userInfo.phone !== t("profile.notProvided") ? "disabled" : ""}`}
                                                    />
                                                    {formErrors.phone && (
                                                        <p className="form-error">{formErrors.phone}</p>
                                                    )}
                                                    {userInfo.phone && userInfo.phone !== t("profile.notProvided") && (
                                                        <p className="form-hint">{t("profile.hints.phoneCannotChange")}</p>
                                                    )}
                                                </div>
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.birthDate")}</label>
                                                    <input
                                                        name="birthDate"
                                                        type="date"
                                                        value={editForm.birthDate}
                                                        onChange={(e) =>
                                                            setEditForm({ ...editForm, birthDate: e.target.value })
                                                        }
                                                        className="form-input"
                                                    />
                                                    {formErrors.birthDate && (
                                                        <p className="form-error">{formErrors.birthDate}</p>
                                                    )}
                                                </div>
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.address")}</label>
                                                    <input
                                                        name="address"
                                                        value={editForm.address}
                                                        onChange={(e) =>
                                                            setEditForm({ ...editForm, address: e.target.value })
                                                        }
                                                        className="form-input"
                                                    />
                                                    {formErrors.address && (
                                                        <p className="form-error">{formErrors.address}</p>
                                                    )}
                                                </div>
                                                <div className="profile-form-actions">
                                                    <button
                                                        onClick={handleSave}
                                                        className="save-btn"
                                                    >
                                                        <Save className="icon-sm" /> {t("profile.save")}
                                                    </button>
                                                    <button
                                                        onClick={handleCancel}
                                                        className="cancel-btn"
                                                    >
                                                        <X className="icon-sm" /> {t("profile.cancel")}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="profile-info-grid">
                                                <div className="info-column">
                                                    <div className="profile-info-item">
                                                        <User className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.fullName")}</p>
                                                            <p className="info-value">{userInfo.fullName}</p>
                                                        </div>
                                                    </div>
                                                    <div className="info-item">
                                                        <Mail className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.email")}</p>
                                                            <p className="info-value">{userInfo.email}</p>
                                                        </div>
                                                    </div>
                                                    <div className="info-item">
                                                        <Phone className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.phone")}</p>
                                                            <p className="info-value">{userInfo.phone}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="info-column">
                                                    <div className="info-item">
                                                        <Calendar className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.birthDate")}</p>
                                                            <p className="info-value">
                                                                {userInfo.birthDate
                                                                    ? new Date(userInfo.birthDate).toLocaleDateString("vi-VN")
                                                                    : t("profile.notProvided")}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="info-item">
                                                        <MapPin className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.address")}</p>
                                                            <p className="info-value">{userInfo.address}</p>
                                                        </div>
                                                    </div>
                                                    <div className="info-item">
                                                        <User className="info-icon" />
                                                        <div>
                                                            <p className="info-label">{t("profile.role")}</p>
                                                            <div className={`profile-badge ${getRoleColor(userInfo.role)}`}>
                                                                {userInfo.role}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "history" && (
                            <div className="profile-tab-content active">
                                <div className="profile-card">
                                    <div className="profile-card-header">
                                        <h2>{userInfo.role === "user" ? t("profile.ticketHistory.title") : t("profile.workHistory.title")}</h2>
                                    </div>
                                    <div className="profile-card-content">
                                        {isLoading ? (
                                            <div className="loading">
                                                <Loader className="icon-sm" /> {t("profile.loadingHistory")}
                                            </div>
                                        ) : userInfo.role === "user" && ticketHistory.length === 0 ? (
                                            <div className="no-data">
                                                {t("profile.noTicketHistory")}
                                            </div>
                                        ) : userInfo.role !== "user" && workHistory.length === 0 ? (
                                            <div className="no-data">
                                                {t("profile.noWorkHistory")}
                                            </div>
                                        ) : (
                                            <div className="history-list">
                                                {userInfo.role === "user"
                                                    ? paginatedTickets.map((history) => (
                                                            <div
                                                                key={history.ticketId}
                                                                className="history-card"
                                                            >
                                                                <div className="profile-card-content">
                                                                    <div className="history-item">
                                                                        <div className="history-details">
                                                                            <h3 className="history-title">
                                                                                {history.movieTitle || t("profile.noData")}
                                                                            </h3>
                                                                            <div className="history-grid">
                                                                                <div className="history-info">
                                                                                    <Armchair className="info-icon" />
                                                                                    {t("profile.ticketHistory.seat")}: {history.seatNumber}
                                                                                </div>
                                                                                <div className="history-info">
                                                                                    <Calendar className="info-icon" />
                                                                                    {t("profile.ticketHistory.bookingDate")}: {new Date(history.createdAt).toLocaleDateString("vi-VN")}
                                                                                </div>
                                                                                <div className="history-info">
                                                                                    <DollarSign className="info-icon" />
                                                                                    {t("profile.ticketHistory.price")}: {Number(history.totalPrice).toLocaleString("vi-VN")} VND
                                                                                </div>
                                                                                <div className="history-info">
                                                                                    <CheckCircle className="info-icon" />
                                                                                    {t("profile.ticketHistory.status")}: {mapStatusToVietnamese(history.status)}
                                                                                </div>
                                                                                <div className="history-info">
                                                                                    <CheckCircle className="info-icon" />
                                                                                    {t("profile.ticketHistory.ticketCode")}: {history.transactionId}
                                                                                </div>
                                                                                <button
                                                                                    onClick={() => openDetailModal(history)}
                                                                                    className="add-button"
                                                                                >
                                                                                    {t("profile.viewDetails")}
                                                                                </button>

                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                            </div>
                                                        ))
                                                    : workHistory.map((work) => (
                                                        <div key={work.id} className="history-card">
                                                            <div className="profile-card-content">
                                                                <div className="history-item">
                                                                    <div className="history-details">
                                                                        <h3 className="history-title">
                                                                            {work.action}
                                                                        </h3>
                                                                        <p className="history-description">
                                                                            {work.details}
                                                                        </p>
                                                                    </div>
                                                                    <div className="history-timestamp">
                                                                        <p>{new Date(work.timestamp).toLocaleString("vi-VN")}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>

                                        )}
                                        <TicketDetailModal
                                            visible={showDetailModal}
                                            onClose={closeDetailModal}
                                            ticket={selectedTicket}
                                        />
                                        {totalPages > 1 && (
                                            <div className="pagination-controls">
                                                <button
                                                    className="pagination-button"
                                                    disabled={currentPage === 1}
                                                    onClick={() => setCurrentPage(currentPage - 1)}
                                                >
                                                    &laquo; {t("profile.pagination.previous")}
                                                </button>

                                                {getPageNumbers().map((page, index) => (
                                                    <button
                                                        key={index}
                                                        className={`pagination-button ${page === currentPage ? "active" : ""}`}
                                                        onClick={() => typeof page === "number" && setCurrentPage(page)}
                                                        disabled={page === "..."}
                                                    >
                                                        {page}
                                                    </button>
                                                ))}

                                                <button
                                                    className="pagination-button"
                                                    disabled={currentPage === totalPages}
                                                    onClick={() => setCurrentPage(currentPage + 1)}
                                                >
                                                    {t("profile.pagination.next")} &raquo;
                                                </button>
                                            </div>
                                        )}

                                        {errorMessage && (
                                            <div className="error-message">
                                                <AlertTriangle className="icon-sm" />
                                                {errorMessage}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                        )}

                        {activeTab === "permissions" && (
                            <div className="profile-tab-content active">
                                {userInfo.role === "user" ? (
                                    <div className="permissions-grid">
                                        <div className="profile-card">
                                            <div className="profile-card-header">
                                                <h2 className="profile-card-title">
                                                    <Star className="star-icon" /> {t("profile.loyalty.title")}
                                                </h2>
                                            </div>
                                            <div className="profile-card-content">
                                                <div className="loyalty-info">
                                                    <div className="loyalty-points-large">
                                                        {userInfo.loyaltyPoints}
                                                    </div>
                                                    <p className="loyalty-label">{t("profile.loyalty.currentPoints")}</p>
                                                    <button
                                                        className="redeem-btn"
                                                        onClick={() => {
                                                            if (isMember) {
                                                                navigate("/discounts");
                                                            } else {
                                                                alert(t("profile.hints.notMember"));
                                                                navigate("/membership");
                                                            }
                                                        }}
                                                    >
                                                        {t("profile.redeemPoints")}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="profile-card">
                                            <div className="profile-card-header">
                                                <h2 className="profile-card-title">{t("profile.loyalty.history")}</h2>
                                            </div>
                                            <div className="profile-card-content">
                                                {isLoading ? (
                                                    <div className="loading">
                                                        <Loader className="icon-sm" /> {t("profile.loadingHistory")}
                                                    </div>
                                                ) : loyaltyHistory.length === 0 ? (
                                                    <div className="no-data">
                                                        {t("profile.noLoyaltyHistory")}
                                                    </div>
                                                ) : (
                                                    <div className="loyalty-history">
                                                        {paginatedLoyaltyHistory.map((item, index) => (
                                                            <div key={index} className="loyalty-item">
                                                                <span className="loyalty-description">{item.movieTitle}</span>
                                                                <span className="loyalty-points-gain">+{item.points} {t("profile.loyalty.pointsGained")}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                {loyaltyTotalPages > 1 && (
                                                    <div className="pagination-controls">
                                                        <button
                                                            className="pagination-button"
                                                            disabled={loyaltyCurrentPage === 1}
                                                            onClick={() => setLoyaltyCurrentPage(loyaltyCurrentPage - 1)}
                                                        >
                                                            &laquo; {t("profile.pagination.previous")}
                                                        </button>
                                                        {getPageNumbers(loyaltyTotalPages, loyaltyCurrentPage).map((page, index) => (
                                                            <button
                                                                key={index}
                                                                className={`pagination-button ${page === loyaltyCurrentPage ? "active" : ""}`}
                                                                onClick={() => typeof page === "number" && setLoyaltyCurrentPage(page)}
                                                                disabled={page === "..."}
                                                            >
                                                                {page}
                                                            </button>
                                                        ))}
                                                        <button
                                                            className="pagination-button"
                                                            disabled={loyaltyCurrentPage === loyaltyTotalPages}
                                                            onClick={() => setLoyaltyCurrentPage(loyaltyCurrentPage + 1)}
                                                        >
                                                            {t("profile.pagination.next")} &raquo;
                                                        </button>
                                                    </div>
                                                )}
                                                {errorMessage && (
                                                    <div className="error-message">
                                                        <AlertTriangle className="icon-sm" />
                                                        {errorMessage}
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="profile-card">
                                        <div className="profile-card-header">
                                            <h2 className="profile-card-title">
                                                {getRoleIcon(userInfo.role)}
                                                <span className="role-title">{t("profile.permissions.title")}</span>
                                            </h2>
                                        </div>
                                        <div className="profile-card-content">
                                            <div className="permissions-grid">
                                                <div>
                                                    <h4 className="profile-section-title">{t("profile.permissions.permissions")}</h4>
                                                    <div className="permissions-list">
                                                        {getPermissions(userInfo.role).map((permission, index) => (
                                                            <div key={index} className="permission-item">
                                                                <div className="permission-dot"></div>
                                                                <span className="permission-text">{permission}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <h4 className="profile-section-title">{t("profile.permissions.dashboard")}</h4>
                                                    <div className="dashboard-list">
                                                        {userInfo.role === "admin" && (
                                                            <a href="/admin">
                                                                <button className="dashboard-btn admin">
                                                                    <Shield className="icon-sm" /> {t("profile.dashboard.admin")}
                                                                </button>
                                                            </a>
                                                        )}
                                                        {userInfo.role === "manager" && (
                                                            <a href="/manager">
                                                                <button className="dashboard-btn manager">
                                                                    <Users className="icon-sm" /> {t("profile.dashboard.manager")}
                                                                </button>
                                                            </a>
                                                        )}
                                                        {userInfo.role === "staff" && (
                                                            <a href="/staff">
                                                                <button className="dashboard-btn staff">
                                                                    <CheckCircle className="icon-sm" /> {t("profile.dashboard.staff")}
                                                                </button>
                                                            </a>
                                                        )}
                                                        {userInfo.role === "user" && (
                                                            <a href="/dashboard">
                                                                <button className="dashboard-btn user">
                                                                    <Shield className="icon-sm" /> {t("profile.dashboard.user")}
                                                                </button>
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "settings" && (
                            <div className="profile-tab-content active">
                                <div className="profile-card">
                                    <div className="profile-card-header">
                                        <h2 className="profile-card-title">
                                            {isChangingPassword && isPasswordEmpty
                                                ? t("profile.updatePassword")
                                                : t("profile.tabs.settings")}
                                        </h2>
                                    </div>
                                    <div className="profile-card-content">
                                        {isChangingPassword ? (
                                            <div className="edit-form">
                                                {!isPasswordEmpty && (
                                                    <div className="profile-form-group">
                                                        <label className="profile-form-label">{t("profile.currentPassword")}</label>
                                                        <input
                                                            type="password"
                                                            name="currentPassword"
                                                            value={passwordForm.currentPassword}
                                                            onChange={handlePasswordChange}
                                                            className="form-input"
                                                        />
                                                    </div>
                                                )}
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.newPassword")}</label>
                                                    <input
                                                        type="password"
                                                        name="newPassword"
                                                        value={passwordForm.newPassword}
                                                        onChange={handlePasswordChange}
                                                        className="form-input"
                                                    />
                                                </div>
                                                <div className="profile-form-group">
                                                    <label className="profile-form-label">{t("profile.confirmNewPassword")}</label>
                                                    <input
                                                        type="password"
                                                        name="confirmPassword"
                                                        value={passwordForm.confirmPassword}
                                                        onChange={handlePasswordChange}
                                                        className="form-input"
                                                    />
                                                </div>
                                                {isPasswordEmpty && (
                                                    <p className="form-hint">
                                                        {t("profile.hints.noPasswordSet")}
                                                    </p>
                                                )}
                                                {errorMessage && (
                                                    <p className="form-error">{errorMessage}</p>
                                                )}
                                                <div className="profile-form-actions">
                                                    <button
                                                        onClick={handlePasswordSubmit}
                                                        className="save-btn"
                                                    >
                                                        <Save className="icon-sm" /> {t("profile.save")}
                                                    </button>
                                                    <button
                                                        onClick={handlePasswordCancel}
                                                        className="cancel-btn"
                                                    >
                                                        <X className="icon-sm" /> {t("profile.cancel")}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <button
                                                    className="settings-btn"
                                                    onClick={() => setIsChangingPassword(true)}
                                                >
                                                    {isPasswordEmpty ? t("profile.updatePassword") : t("profile.changePassword")}
                                                </button>
                                                <button
                                                    className="logout-btn"
                                                    onClick={() => {
                                                        localStorage.removeItem("userToken");
                                                        localStorage.removeItem("userSession");
                                                        window.location.href = "/";
                                                    }}
                                                >
                                                    {t("profile.logout")}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}