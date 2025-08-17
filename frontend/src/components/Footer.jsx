import "../style/Home.css";
import React from "react";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>CIMS CINEMA</h3>
            <p>{t("footer.description")}</p>
          </div>
          <div className="footer-section">
            <h4>{t("footer.quickLinks")}</h4>
            <ul>
              <li>
                <a href="/movies">{t("header.movies")}</a>
              </li>
              <li>
                <a href="/cinema">{t("header.cinemas")}</a>
              </li>
              <li>
                <a href="/news">{t("header.news")}</a>
              </li>
              <li>
                <a href="/membership">{t("header.member")}</a>
              </li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>{t("footer.support")}</h4>
            <ul>
              <li>
                <a href="#">{t("footer.contact")}</a>
              </li>
              <li>
                <a href="#">{t("footer.faq")}</a>
              </li>
              <li>
                <a href="#">{t("footer.policy")}</a>
              </li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>{t("footer.followUs")}</h4>
            <div className="social-links">
              <a href="#">
                <i className="fab fa-facebook"></i>
              </a>
              <a href="#">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#">
                <i className="fab fa-youtube"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
