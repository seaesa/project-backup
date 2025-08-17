import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const GoogleAuthHandler = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    useEffect(() => {
        fetch("http://localhost:8080/api/auth/user-info", {
            method: "GET",
            credentials: "include", // Gửi cookie chứa sessionId
        })
            .then((res) => {
                if (!res.ok) {
                    return res.json().then((data) => {
                        throw new Error(data.error || t("auth.unknownServerError"));
                    }).catch(() => {
                        throw new Error(t("auth.systemError"));
                    });
                }
                return res.json();
            })
            .then((data) => {
                const userSession = {
                    ...data,
                    name: data.fullName || data.email,
                    role: data.role.toLowerCase(),
                    token: data.token,
                    accountId: data.accountId,
                    loginTime: new Date().toISOString(),
                };
                localStorage.setItem("userToken", userSession.token);
                localStorage.setItem("userSession", JSON.stringify(userSession));
                onLoginSuccess(userSession);

                // Điều hướng về dashboard
                navigate("/dashboard");
            })
            .catch((err) => {
                console.error("Lỗi xử lý đăng nhập Google:", err.message);
                // Chuyển hướng đến trang login với thông báo lỗi
                navigate("/login", { state: { error: err.message } });
            });
    }, [navigate, onLoginSuccess, t]);

    return <div>{t("auth.processingGoogleLogin")}</div>;
};

export default GoogleAuthHandler;