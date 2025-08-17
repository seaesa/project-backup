import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import "../style/Register.css";

export default function RegisterPage() {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert(t("auth.passwordMismatch"));
      return;
    }

    if (!formData.agreeTerms) {
      alert(t("auth.agreeTerms"));
      return;
    }

    setIsLoading(true);

    try {
      console.log(
        "Sending request to:",
        "http://localhost:8080/api/auth/register"
      );
      console.log("Payload:", {
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
      });

      const response = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          fullName: formData.fullName,
          phoneNumber: formData.phone,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      console.log("Response status:", response.status);
      console.log("Payload:", {
        fullName: formData.fullName,
        phoneNumber: formData.phone,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (response.ok) {
        const data = await response.json();
        const email = data.email || formData.email;
        window.location.href = `/verify-otp?email=${encodeURIComponent(
          email
        )}&flow=register`;
      } else {
        const errorData = await response.json().catch(() => null);
        const errorMessage =
          errorData?.error || errorData?.message || t("auth.registrationError");
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Network error:", error);
      alert(`${t("auth.connectionError")}: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="logo-container">
            <span className="logo">C</span>
            <h1>CIMS CINEMA</h1>
          </div>
          <h2 className="register-title">{t("auth.register")}</h2>
          <p className="register-subtitle">{t("auth.createAccount")}</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {[
            {
              label: t("auth.fullName"),
              name: "fullName",
              type: "text",
              placeholder: t("auth.fullName"),
            },
            {
              label: t("auth.phone"),
              name: "phone",
              type: "tel",
              placeholder: t("auth.phone"),
            },
            {
              label: t("auth.email"),
              name: "email",
              type: "email",
              placeholder: t("auth.email"),
            },
          ].map(({ label, name, type, placeholder }) => (
            <div key={name} className="register-form-group">
              <label className="register-form-label">{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={formData[name]}
                onChange={(e) =>
                  setFormData({ ...formData, [name]: e.target.value })
                }
                className="register-form-input"
                required
              />
            </div>
          ))}

          {/* Password */}
          <div className="register-form-group">
            <label className="register-form-label">{t("auth.password")}</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={t("auth.password")}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="register-form-input"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? t("common.hide") : t("common.show")}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="register-form-group">
            <label className="register-form-label">
              {t("auth.confirmPassword")}
            </label>
            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder={t("auth.confirmPassword")}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="register-form-input"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? t("common.hide") : t("common.show")}
              </button>
            </div>
          </div>

          <div className="terms-group">
            <input
              type="checkbox"
              className="terms-checkbox"
              checked={formData.agreeTerms}
              onChange={(e) =>
                setFormData({ ...formData, agreeTerms: e.target.checked })
              }
              required
            />
            <span className="terms-text">
              Tôi đồng ý với{" "}
              <a href="/terms" className="terms-link">
                Điều khoản sử dụng
              </a>{" "}
              và{" "}
              <a href="/privacy" className="terms-link">
                Chính sách bảo mật
              </a>
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="register-submit-button"
          >
            {isLoading ? t("common.loading") : t("auth.register")}
          </button>
        </form>

        <div className="login-link">
          <span className="login-text">Đã có tài khoản? </span>
          <a href="/login" className="login-action">
            {t("auth.login")}
          </a>
        </div>
      </div>
    </div>
  );
}
