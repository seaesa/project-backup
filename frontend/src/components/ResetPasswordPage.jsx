import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../style/ChangePassword.css";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const email = searchParams.get("email");
    const { t } = useTranslation();

    useEffect(() => {
        if (!email || email.trim() === "") {
            setError(t("auth.emailNotFound"));
            navigate("/forgot-password");
        }
    }, [email, navigate, t]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!password || !confirmPassword) {
            setError(t("auth.passwordRequired"));
            return;
        }
        if (password !== confirmPassword) {
            setError(t("auth.passwordNotMatch"));
            return;
        }

        try {
            const response = await fetch(`http://localhost:8080/api/auth/reset-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password, confirmPassword }),
            });

            if (response.ok) {
                const data = await response.json();
                setMessage(data.message || t("auth.resetPasswordSuccess"));

                // Sau 1.5s chuyển về trang login
                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                const errorData = await response.json();
                setError(errorData.error || t("auth.resetPasswordFailed"));
            }
        } catch (err) {
            setError(`${t("auth.connectionErrorReset")} ${err.message}`);
        }
    };

    return (
        <div className="change-password-container">
            <div className="change-password-wrapper">
                <a href="/forgot-password" className="change-back-link">
                    <span className="back-arrow">←</span>
                    {t("auth.backToForgotPassword")}
                </a>

                <div className="change-card">
                    <div className="change-header text-center">
                        <div className="logo-container">
                            <span className="logo">C</span>
                            <h1>CIMS CINEMA</h1>
                        </div>
                        <h2 className="change-title">{t("auth.resetPasswordTitle")}</h2>
                        <p className="change-subtitle">
                            {t("auth.resetPasswordDesc")} {email ? email : t("auth.email")}
                        </p>
                    </div>

                    <div className="change-card-content">
                        <form onSubmit={handleSubmit} className="change-form">
                            <div className="change-form-group">
                                <label className="change-form-label">{t("auth.newPassword")}</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={t("auth.enterNewPassword")}
                                    className="change-form-input"
                                    required
                                />
                            </div>
                            <div className="change-form-group">
                                <label className="change-form-label">{t("auth.confirmPassword")}</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder={t("auth.reEnterNewPassword")}
                                    className="change-form-input"
                                    required
                                />
                            </div>
                            {error && <p className="error-message">{error}</p>}
                            {message && <p className="success-message">{message}</p>}

                            <button
                                type="submit"
                                className="change-submit-button"
                                disabled={!password || !confirmPassword}
                            >
                                {t("auth.confirm")}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
