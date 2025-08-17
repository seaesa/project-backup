import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import '../style/VerifyOTP.css';

export default function VerifyOTPPage() {
    const { t } = useTranslation();
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [countdown, setCountdown] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");
    const [flow, setFlow] = useState("register"); // Default flow is register
    const navigate = useNavigate();
    const location = useLocation();

    // Lấy email và flow từ URL params khi component mount
    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const emailParam = urlParams.get("email");
        const flowParam = urlParams.get("flow") || "register";
        if (emailParam) setEmail(emailParam);
        setFlow(flowParam);

        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [countdown, location.search]);

    // Xử lý thay đổi OTP
    const handleOtpChange = (index, value) => {
        if (/^\d?$/.test(value) && value.length <= 1) { // Chỉ cho phép số và tối đa 1 ký tự
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            // Auto focus next input
            if (value && index < 5) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                nextInput?.focus();
            }
        }
    };

    // Xử lý submit OTP
    const handleSubmit = async (e) => {
        e.preventDefault();
        const otpString = otp.join("");
        if (!otpString || otpString.length !== 6) {
            setError(t("auth.pleaseEnterFullOtp"));
            return;
        }

        try {
            const url = flow === "forgot"
                ? `http://localhost:8080/api/auth/verify-otp-forgot`
                : `http://localhost:8080/api/auth/verify-otp`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    otp: otpString,
                }),
            });

            if (response.ok) {
                setError("");
                setMessage(t("auth.otpVerificationSuccess"));
                setTimeout(() => {
                    if (flow === "register") {
                        navigate("/login");
                    } else if (flow === "forgot") {
                        navigate(`/change-password?email=${encodeURIComponent(email)}`);
                    }
                }, 1000);
            } else {
                const errorData = await response.text();
                setError(errorData || t("auth.otpVerificationFailed"));
            }
        } catch (error) {
            setError(`${t("auth.connectionErrorOtp")} ${error.message}`);
        }
    };

    // Xử lý gửi lại OTP
    const handleResendOtp = async () => {
        if (canResend) {
            setCountdown(60);
            setCanResend(false);
            setError("");
            setMessage("");

            try {
                const response = await fetch(
                    `http://localhost:8080/api/auth/resend-otp?email=${encodeURIComponent(email)}&flow=${flow}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                if (response.ok) {
                    setMessage(t("auth.newOtpSent"));
                } else {
                    const errorData = await response.text();
                    setError(errorData || t("auth.resendOtpFailed"));
                    setCanResend(true);
                }
            } catch (error) {
                setError(`${t("auth.resendOtpError")} ${error.message}`);
                setCanResend(true);
            }
        }
    };

    return (
        <div className="otp-container">
            <div className="otp-wrapper">
                <a
                    href={flow === "register" ? "/register" : "/forgot-password"}
                    className="otp-back-link"
                >
                    <span className="back-arrow">←</span>
                    {flow === "register" ? t("auth.backToRegister") : t("auth.backToForgotPassword")}
                </a>

                <div className="otp-card">
                    <div className="otp-header">
                        <div className="logo-container">
                            <span className="logo">C</span>
                            <h1>CIMS CINEMA</h1>
                        </div>
                        <h2 className="verify-title">{t("auth.otpVerificationTitle")}</h2>
                        <p className="otp-subtitle">
                            {t("auth.otpSentTo")} {email || t("auth.email")}
                        </p>
                    </div>

                    <div className="otp-content">
                        <form onSubmit={handleSubmit} className="otp-form">
                            <div className="otp-group">
                                <label className="otp-label">
                                    {t("auth.enterOtpCode")}
                                </label>
                                <div className="otp-inputs">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            id={`otp-${index}`}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Backspace" && !digit && index > 0) {
                                                    const prevInput = document.getElementById(`otp-${index - 1}`);
                                                    prevInput?.focus();
                                                }
                                            }}
                                            className="otp-input"
                                            required
                                            autoFocus={index === 0}
                                        />
                                    ))}
                                </div>
                            </div>
                            {error && <p className="error-message">{error}</p>}
                            {message && <p className="success-message">{message}</p>}

                            <button
                                type="submit"
                                className="otp-submit-button"
                                disabled={!otp.every((digit) => digit)}
                            >
                                {t("auth.verify")}
                            </button>
                        </form>

                        <div className="resend-section text-center">
                            {canResend ? (
                                <button
                                    onClick={handleResendOtp}
                                    className="resend-button"
                                >
                                    {t("auth.resendOTP")}
                                </button>
                            ) : (
                                <p className="resend-timer">{t("auth.resendOtpAfter")} {countdown}s</p>
                            )}
                        </div>

                        <div className="help-section text-center">
                            <p className="help-text">
                                {t("auth.didNotReceiveCode")}{" "}
                                <a
                                    href={flow === "register" ? "/register" : "/forgot-password"}
                                    className="help-link"
                                >
                                    {flow === "register" ? t("auth.changeEmail") : t("auth.changePhone")}
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}