// src/components/PaymentSuccess.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import '../style/Payment.css'

const API_BASE_URL = "http://localhost:8080";

const PaymentSuccess = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const [orderDetails, setOrderDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const updatePaymentStatus = async () => {
            const query = new URLSearchParams(location.search);
            const orderCode = query.get("orderCode");
            const status = query.get("status");
            const userToken = localStorage.getItem("userToken");

            if (!orderCode) {
                setError(t("payment.missingTransactionCode"));
                navigate(`/payment-failure?error=${encodeURIComponent(t("payment.missingTransactionCode"))}`);
                return;
            }

            if (status === "PAID") {
                try {
                    // Gọi API để cập nhật trạng thái
                    await axios.post(
                        `${API_BASE_URL}/api/v1/payments/update-status`,
                        { orderCode, status },
                        {
                            headers: userToken ? { Authorization: `Bearer ${userToken}` } : {},
                            withCredentials: true,
                        }
                    );
                } catch (err) {
                    console.error("Lỗi khi cập nhật trạng thái:", err);
                    const errorMessage = err.response?.data?.message || t("payment.cannotUpdateStatus");
                    setError(errorMessage);
                    navigate(`/payment-failure?error=${encodeURIComponent(errorMessage)}`);
                    return;
                }
            }

            // Lấy chi tiết giao dịch sau khi cập nhật trạng thái
            try {
                const response = await axios.get(`${API_BASE_URL}/api/v1/payments/${orderCode}`, {
                    headers: userToken ? { Authorization: `Bearer ${userToken}` } : {},
                    withCredentials: true,
                });
                setOrderDetails(response.data);
            } catch (err) {
                console.error("Lỗi khi lấy thông tin giao dịch:", err);
                const errorMessage = err.response?.data?.message || t("payment.cannotGetTransactionInfo");
                setError(errorMessage);
                navigate(`/payment-failure?error=${encodeURIComponent(errorMessage)}`);
            } finally {
                setLoading(false);
            }
        };

        updatePaymentStatus();
    }, [location, navigate, t]);

    if (loading) return <div className="loading">{t("common.loading")}</div>;
    if (error) return <div className="error">{t("common.error")}: {error}</div>;

    return (
        <div className="payment-success">
            <h2>{t("payment.paymentSuccess")}</h2>
            {orderDetails && (
                <div>
                    <p>{t("payment.transactionCode")}: {orderDetails.orderCode}</p>
                    <p>{t("payment.totalAmount")}: {orderDetails.amount.toLocaleString()}đ</p>
                    <p>{t("payment.description")}: {orderDetails.description}</p>
                    <p>{t("payment.status")}: {orderDetails.status}</p>
                </div>
            )}
            <button onClick={() => navigate("/dashboard")}>{t("common.backToMain")}</button>
        </div>
    );
};

export default PaymentSuccess;