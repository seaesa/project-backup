import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import '../style/Payment.css'

const PaymentCancel = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState(60);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const orderCode = params.get("orderCode");

        if (orderCode) {
            console.log("Hủy thanh toán với orderCode:", orderCode);
        }

        const intervalId = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalId);
                    navigate("/");
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalId);
    }, [location, navigate]);

    return (
        <div className="payment-container-cancel" style={{ textAlign: "center", padding: "2rem" }}>
            <h2>{t("payment.paymentCancelled")}</h2>
            <p>{t("payment.redirectingHome")} {countdown} {t("common.seconds")}...</p>
            <button onClick={() => navigate("/")} style={{ marginTop: "1rem", padding: "10px 20px", fontSize: "16px" }}>
                {t("common.backToHome")}
            </button>
        </div>
    );
};

export default PaymentCancel;
