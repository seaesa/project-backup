import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import "../style/LoginPage.css";
import { useNavigate, useLocation } from "react-router-dom";

export default function LoginPage({ onLoginSuccess }) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Handle errors from query parameters and location.state
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const errorFromQuery = queryParams.get("error");

    if (errorFromQuery) {
      setErrorMessage(decodeURIComponent(errorFromQuery));
      navigate(location.pathname, { replace: true, state: location.state });
    } else if (location.state?.error) {
      setErrorMessage(location.state.error);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          identifier: formData.emailOrPhone,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store token and user session
        localStorage.setItem("userToken", data.token);
        localStorage.setItem("accountId", data.accountId);
        localStorage.setItem(
          "userSession",
          JSON.stringify({
            ...data,
            role: data.role,
            fullName: data.fullName,
            email: data.email || formData.emailOrPhone, // Use response email or fallback to input
            message: data.message,
            redirectTo: data.redirectTo,
            token: data.token,
            accountId: data.accountId,
          })
        );
        onLoginSuccess(data);
        navigate(data.redirectTo || "/dashboard");
      } else {
        setErrorMessage(data.error || t("auth.loginFailed"));
      }
    } catch (error) {
      console.error("Lỗi kết nối:", error);
      setErrorMessage(t("common.connectionError"));
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:8080/oauth2/authorization/google";
  };

  const handleRegisterClick = (e) => {
    e.preventDefault();
    navigate("/register");
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-container">
              <span className="logo">C</span>
              <h1>CIMS CINEMA</h1>
            </div>
            <h2>{t("auth.login")}</h2>
            <p className="welcome-text">{t("auth.welcomeBack")}</p>
          </div>

          <div className="login-form">
            {errorMessage && (
              <div
                className="error-message"
                style={{
                  color: "red",
                  marginBottom: "15px",
                  textAlign: "center",
                  padding: "10px",
                  backgroundColor: "#ffe6e6",
                  borderRadius: "5px",
                }}
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-content">
              <div className="input-group">
                <label className="head-label">{t("auth.email")}</label>
                <input
                  type="text"
                  name="identifier"
                  placeholder={t("auth.email")}
                  value={formData.emailOrPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, emailOrPhone: e.target.value })
                  }
                  className="login-input-field"
                  required
                />
              </div>

              <div className="input-group">
                <label className="head-label">{t("auth.password")}</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.password")}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="login-input-field"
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

              <div className="options">
                <label className="checkbox-label">
                  <input type="checkbox" className="checkbox" />
                  <span>{t("auth.rememberLogin")}</span>
                </label>
                <a href="/forgot-password" className="forgot-password">
                  {t("auth.forgotPassword")}
                </a>
              </div>

              <button type="submit" className="login-button">
                {t("auth.login")}
              </button>
            </form>

            <div className="divider">
              <span>{t("auth.or")}</span>
            </div>

            <button onClick={handleGoogleLogin} className="google-button">
              <svg
                className="google-icon"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {t("auth.loginWithGoogle")}
            </button>

            <div className="register-link">
              <span>{t("auth.noAccount")} </span>
              <a href="" onClick={handleRegisterClick}>
                {t("auth.register")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
