import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Header({
  currentUser,
  onShowLogin,
  onLogout,
  onNavigate,
}) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [branches, setBranches] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [languageDropdown, setLanguageDropdown] = useState(false);

  const API_BASE_URL = "http://localhost:8080";
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    let isMounted = true;

    const fetchBranches = async () => {
      try {
        console.log("Fetching branches");
        const response = await axios.get(`${API_BASE_URL}/api/branches`);
        if (isMounted) {
          console.log("Branches response:", response.data);
          setBranches(response.data || []);
          setLoading(false);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message || "Lỗi khi tải danh sách chi nhánh"
          );
          console.error("Error fetching branches:", error);
          setLoading(false);
        }
      }
    };

    fetchBranches();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const toggleDropdown = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  const toggleLanguageDropdown = () => {
    setLanguageDropdown(!languageDropdown);
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setLanguageDropdown(false);
  };

  console.log("Header - currentUser:", currentUser);

  return (
    <header className="header">
      <div className="header-container">
        <div className="nav-brand">
          <a href="/" className="logo">
            C
          </a>
          <a href="/" className="brand-name">
            CIMS CINEMA
          </a>
        </div>

        <nav className="nav-menu">
          <div className="dropdown">
            <button
              className="nav-link dropdown-toggle"
              onClick={() => toggleDropdown("movies")}
            >
              {t("header.movies")} <i className="fas fa-chevron-down"></i>
            </button>
            {activeDropdown === "movies" && (
              <div className="dropdown-menu">
                <button
                  className="nav-link"
                  onClick={() => onNavigate("/movies?status=NOW_SHOWING")}
                >
                  {t("header.nowShowing")}
                </button>
                <button
                  className="nav-link"
                  onClick={() => onNavigate("/movies?status=COMING_SOON")}
                >
                  {t("header.comingSoon")}
                </button>
              </div>
            )}
          </div>

          <div className="dropdown">
            <button
              className="nav-link dropdown-toggle"
              onClick={() => toggleDropdown("cinemas")}
            >
              {t("header.cinemas")} <i className="fas fa-chevron-down"></i>
            </button>
            {activeDropdown === "cinemas" && (
              <div className="dropdown-menu">
                {branches.map((branch) => (
                  <button
                    key={branch.branchId}
                    className="nav-link"
                    onClick={() => {
                      const path = `/cinema/${branch.branchId}`;
                      if (window.location.pathname === path) {
                        navigate("/refresh", { replace: true });
                        setTimeout(() => navigate(path), 0);
                      } else {
                        navigate(path);
                      }
                    }}
                  >
                    {branch.name}
                  </button>
                ))}
                {branches.length === 0 && (
                  <div className="dropdown-item disabled">
                    {t("header.noBranches")}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="dropdown">
            <button
              className="nav-link dropdown-toggle"
              onClick={() => toggleDropdown("member")}
            >
              {t("header.member")} <i className="fas fa-chevron-down"></i>
            </button>
            {activeDropdown === "member" && (
              <div className="dropdown-menu">
                <button
                  className="nav-link"
                  onClick={() => onNavigate("/membership")}
                >
                  {t("header.membership")}
                </button>
                <button
                  className="nav-link"
                  onClick={() => onNavigate("/profile")}
                >
                  {t("header.profile")}
                </button>
              </div>
            )}
          </div>

          <a href="/news" className="nav-link">
            {t("header.news")}
          </a>
        </nav>

        <div className="nav-actions">
          {/* Language Selector */}
          <div className="language-selector">
            <button
              className="language-button"
              onClick={toggleLanguageDropdown}
            >
              <i className="fas fa-globe"></i>
              {i18n.language === "vi" ? "VI" : "EN"}
            </button>
            {languageDropdown && (
              <div className="language-dropdown">
                <button
                  className={`language-option ${
                    i18n.language === "vi" ? "active" : ""
                  }`}
                  onClick={() => changeLanguage("vi")}
                >
                  {t("language.vi")}
                </button>
                <button
                  className={`language-option ${
                    i18n.language === "en" ? "active" : ""
                  }`}
                  onClick={() => changeLanguage("en")}
                >
                  {t("language.en")}
                </button>
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="user-menu">
              <button
                className="user-name-button"
                onClick={() => onNavigate("/profile")}
              >
                {currentUser.name || t("header.user")}
              </button>
              <button className="btn-dn btn-outline" onClick={onLogout}>
                {t("header.logout")}
              </button>
            </div>
          ) : (
            <button className="btn-dn btn-primary" onClick={onShowLogin}>
              {t("header.login")}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
