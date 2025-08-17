import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import '../style/Payment.css'

const PaymentFailure = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState(1000000000);

    useEffect(() => {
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
    }, [navigate]);

    return (
        <div className="payment-container-cancel" style={{ textAlign: "center", padding: "2rem" }}>
            <h2>{t("payment.paymentError")}</h2>
            <p>{t("payment.paymentErrorApology")}</p>
            <p>{t("payment.redirectingHome")} {countdown} {t("common.seconds")}...</p>
            <button onClick={() => navigate("/")} style={{ marginTop: "1rem", padding: "10px 20px", fontSize: "16px" }}>
                {t("common.backToHome")}
            </button>
        </div>
    );
};

export default PaymentFailure;
