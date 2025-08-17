import React, { useState, useEffect } from "react";
import "./App.css";
import "./i18n";
import {
  Route,
  Routes,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Header from "./components/Header";
import LoginPage from "./components/LoginPage";
import Footer from "./components/Footer";
import HomePage from "./components/HomePage";
import NewsListPage from "./components/NewsListPage";
import NewsDetailPage from "./components/NewsDetailPage";
import MembershipPage from "./components/MembershipPage";
import AdminPage from "./components/AdminPage";
import RegisterPage from "./components/RegisterPage";
import VerifyOTPPage from "./components/VerifyOTP";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import ResetPasswordPage from "./components/ResetPasswordPage";
import ProfilePage from "./components/Profile";
import GoogleAuthHandler from "./components/GoogleAuthHandler";
import DiscountPage from "./components/DiscountPage";
import ManagerPage from "./components/ManagerPage";
import StaffPage from "./components/StaffPage";
import MovieDetail from "./components/MovieDetail";
import BookingPage from "./components/BookingPage";
import MoviesPage from "./components/MovieListPage";
import Cinema from "./components/Cinema";
import PaymentSuccess from "./components/PaymentSuccess";
import PaymentCancel from "./components/PaymentCancel";
import PaymentFailure from "./components/PaymentFailure";
import StatisticPage from "./components/StatisticPage";
import StatisticTicketPage from "./components/StatisticTicketPage";
import ChatButton from "./components/ChatButton";

function App() {
  const [userSession, setUserSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    const session = localStorage.getItem("userSession");
    const currentPath = location.pathname;
    const isPaymentRoute = [
      "/payment-success",
      "/payment-cancel",
      "/payment-failure",
    ].includes(currentPath);

    // Bỏ qua các route thanh toán
    if (isPaymentRoute) {
      setIsLoading(false);
      return;
    }

    if (token && session) {
      try {
        const parsedSession = JSON.parse(session);
        console.log("Parsed userSession:", parsedSession);
        setUserSession(parsedSession);

        const isAuthRoute = [
          "/login",
          "/register",
          "/verify-otp",
          "/forgot-password",
          "/statistics",
          "/discounts",
          "/change-password",
        ].includes(currentPath);

        if (parsedSession.role && !isAuthRoute) {
          let expectedPath = "/dashboard";
          const role = parsedSession.role.toLowerCase();
          if (role === "admin") expectedPath = "/admin";
          else if (role === "manager") expectedPath = "/manager";
          else if (role === "staff") expectedPath = "/staff";

          const validPaths = [
            "/dashboard",
            "/admin",
            "/manager",
            "/staff",
            "/membership",
            "/news",
            "/movies",
            "/movie-details",
            "/profile",
            "/discounts",
            "/statistics",
            "/booking",
            "/cinema",
            "/payment-success",
            "/payment-cancel",
            "/payment-failure",
          ];

          const isStatisticRoute = currentPath.startsWith("/statistics");
          const isCinemaRoute = currentPath.startsWith("/cinema/");
          const isNewsDetailRoute = currentPath.match(/^\/news\/\d+$/);
          if (
            !validPaths.includes(currentPath) &&
            currentPath !== expectedPath &&
            !isCinemaRoute &&
            !isNewsDetailRoute &&
            !isStatisticRoute
          ) {
            navigate(expectedPath);
          }
        }
      } catch (e) {
        console.error("Lỗi phân tích userSession:", e);
        localStorage.removeItem("userToken");
        localStorage.removeItem("userSession");
        setUserSession(null);
        navigate("/login"); // Chuyển hướng đến login nếu có lỗi
      }
    }
    setIsLoading(false);
  }, [navigate, location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userSession");
    setUserSession(null);
    navigate("/login");
  };

  const onShowLogin = () => {
    navigate("/login");
  };

  const onNavigate = (path) => {
    console.log("Đang điều hướng đến:", path);
    navigate(path);
  };

  const handleLoginSuccess = (sessionData) => {
    console.log("Dữ liệu phiên nhận được:", sessionData);
    const newSession = {
      ...sessionData,
      token: sessionData.token,
      name:
        sessionData.fullName ||
        sessionData.name ||
        sessionData.identifier ||
        "Người dùng",
      role: sessionData.role
        ? sessionData.role.replace("ROLE_", "").toLowerCase()
        : "user",
      loginTime: new Date().toISOString(),
    };
    if (!newSession.token) {
      console.error("Token is missing! Cannot continue login.");
      return;
    }

    localStorage.setItem("userToken", newSession.token);
    localStorage.setItem("userSession", JSON.stringify(newSession));
    setUserSession(newSession);

    let redirectPath = "/dashboard";
    if (newSession.role === "admin") redirectPath = "/admin";
    else if (newSession.role === "manager") redirectPath = "/manager";
    else if (newSession.role === "staff") redirectPath = "/staff";

    console.log(
      "Đang chuyển hướng đến:",
      redirectPath,
      "role:",
      newSession.role
    );
    navigate(redirectPath);
  };

  if (isLoading) return <div className="loading">Đang tải...</div>;

  const getRedirectPath = (role) => {
    if (role === "admin") return "/admin";
    if (role === "manager") return "/manager";
    if (role === "staff") return "/staff";
    return "/dashboard";
  };

  return (
    <div className="app">
      <Header
        currentUser={userSession}
        onShowLogin={onShowLogin}
        onLogout={handleLogout}
        onNavigate={onNavigate}
      />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/login"
            element={
              userSession ? (
                <Navigate to={getRedirectPath(userSession.role)} />
              ) : (
                <LoginPage onLoginSuccess={handleLoginSuccess} />
              )
            }
          />
          <Route
            path="/register"
            element={
              userSession ? (
                <Navigate to={getRedirectPath(userSession.role)} />
              ) : (
                <RegisterPage />
              )
            }
          />
          <Route
            path="/verify-otp"
            element={
              userSession ? (
                <Navigate to={getRedirectPath(userSession.role)} />
              ) : (
                <VerifyOTPPage onVerifySuccess={handleLoginSuccess} />
              )
            }
          />
          <Route
            path="/forgot-password"
            element={
              userSession ? (
                <Navigate to={getRedirectPath(userSession.role)} />
              ) : (
                <ForgotPasswordPage />
              )
            }
          />
          <Route path="/change-password" element={<ResetPasswordPage />} />
          <Route
            path="/google-success"
            element={<GoogleAuthHandler onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/admin"
            element={
              userSession?.role === "admin" ? (
                <AdminPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/manager"
            element={
              userSession?.role === "manager" ? (
                <ManagerPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/staff"
            element={
              userSession?.role === "staff" ? (
                <StaffPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              userSession &&
              !["admin", "manager", "staff"].includes(userSession.role) ? (
                <HomePage />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/membership"
            element={
              userSession && ["user", "staff"].includes(userSession.role) ? (
                <MembershipPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="/news" element={<NewsListPage />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route
            path="/profile"
            element={userSession ? <ProfilePage /> : <Navigate to="/login" />}
          />

          <Route path="/movie-details" element={<MovieDetail />} />
          <Route
            path="/booking"
            element={userSession ? <BookingPage /> : <Navigate to="/login" />}
          />
          <Route path="/movies/:status" element={<MoviesPage />} />
          <Route
            path="/discounts"
            element={userSession ? <DiscountPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/statistics/:type"
            element={
              userSession ? (
                <StatisticPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/statistics/tickets"
            element={
              userSession ? (
                <StatisticTicketPage currentUser={userSession} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/cinema/:city"
            element={<Cinema key={location.key} currentUser={userSession} />}
          />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-cancel" element={<PaymentCancel />} />
          <Route path="*" element={<Navigate to="/" />} />
          <Route path="/payment-failure" element={<PaymentFailure />} />
        </Routes>
      </main>

      <Footer />
      <ChatButton currentUser={userSession} />
    </div>
  );
}

export default App;
