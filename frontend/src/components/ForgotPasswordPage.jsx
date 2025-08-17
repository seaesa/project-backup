import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, Link } from "react-router-dom";
import "../style/ForgotPasswordPage.css";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    email: "",
  });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = `http://localhost:8080/api/auth/forgot-password?email=${encodeURIComponent(
        formData.email
      )}`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        navigate(
          `/verify-otp?email=${encodeURIComponent(formData.email)}&flow=forgot`
        );
      } else {
        const errorData = await response.json();
        alert(errorData.error || t("auth.verificationCodeError"));
      }
    } catch (error) {
      alert(t("common.connectionError"));
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-wrapper">
        {/* Back to login */}
        <Link to="/login" className="forgot-back-link">
          <span className="back-arrow">←</span>
          {t("auth.backToLogin")}
        </Link>

        <div className="forgot-card">
          <div className="forgot-header text-center">
            <div className="logo-container">
              <span className="logo">C</span>
              <h1>CIMS CINEMA</h1>
            </div>
            <h2 className="forgot-title">{t("auth.forgotPasswordTitle")}</h2>
            <p className="forgot-subtitle">{t("auth.forgotPasswordDesc")}</p>
          </div>

          <div className="forgot-content">
            <form onSubmit={handleSubmit} className="forgot-form">
              <div className="forgot-form-group">
                <label className="form-label">{t("auth.email")}</label>
                <input
                  type="email"
                  placeholder={t("auth.email")}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="forgot-form-input"
                  required
                />
              </div>

              <button type="submit" className="forgot-submit-button">
                {t("auth.sendVerificationCode")}
              </button>
            </form>

            <div className="login-link">
              <span className="login-text">{t("auth.rememberPassword")} </span>
              <Link to="/login" className="login-action">
                {t("auth.login")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
