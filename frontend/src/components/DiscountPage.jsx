import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "../style/DiscountPage.css";

export default function DiscountPage() {
    const { t } = useTranslation();
    const [discounts, setDiscounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState({ message: "", visible: false });
    const [confirmModal, setConfirmModal] = useState({
        visible: false,
        code: "",
        pointCost: 0,
        discountId: null,
        message: ""
    });

    const fetchDiscounts = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/discounts/data");
            if (!res.ok) throw new Error();
            const active = (await res.json()).filter(
                d =>
                    d.isActive &&
                    new Date(d.endDate) >= new Date() &&
                    (d.usageLimit === 999 || d.usageLimit > 0)
            );
            setDiscounts(active);
        } catch {
            setError(t("discounts.loadError"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiscounts();
    }, []);

    const handleRedeem = async (code, pointCost, discountId) => {
        console.log("Redeeming discount with ID:", discountId);
        if (!discountId || isNaN(discountId)) {
            setNotification({ message: t("discounts.invalidDiscountId"), visible: true });
            return;
        }
        // Hiển thị modal xác nhận thay vì window.confirm
        setConfirmModal({
            visible: true,
            code,
            pointCost,
            discountId,
            message: t("discounts.confirmRedeem", { code, pointCost: pointCost > 0 ? t("discounts.willCostPoints", { points: pointCost }) : "" })
        });
    };

    const confirmRedeem = async () => {
        const { discountId, code } = confirmModal;
        setConfirmModal({ visible: false, code: "", pointCost: 0, discountId: null, message: "" });

        const userSession = JSON.parse(localStorage.getItem("userSession"));
        const token = userSession?.token;
        if (!token) {
            setNotification({ message: t("auth.sessionExpired"), visible: true });
            window.location.href = "/login";
            return;
        }

        try {
            const res = await fetch("/api/discounts/redeem", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({ discountId: Number(discountId) }),
            });

            const data = await res.json();
            console.log("Server response:", data);
            setNotification({
                message: data.message.includes("đã đổi") ?
                    t("discounts.alreadyRedeemed", { code }) :
                    data.message,
                visible: true
            });
            if (data.success) {
                fetchDiscounts();
            }
        } catch (error) {
            console.error("Redeem error:", error.message, error);
            setNotification({ message: t("common.connectionError"), visible: true });
        }
    };

    const closeNotification = () => {
        setNotification({ message: "", visible: false });
    };

    const closeConfirmModal = () => {
        setConfirmModal({ visible: false, code: "", pointCost: 0, discountId: null, message: "" });
    };

    const format = d => new Date(d).toLocaleDateString("vi-VN");

    return (
        <div className="discount-table-container">
            <h2 className="page-title">{t("discounts.yourDiscounts")}</h2>

            {loading && <p className="discount-info-text">{t("common.loading")}</p>}
            {error && <p className="error-text">{error}</p>}
            {!loading && discounts.length === 0 && (
                <p className="discount-info-text">{t("discounts.noAvailableDiscounts")}</p>
            )}

            {notification.visible && (
                <div className="notification-modal">
                    <div className="notification-content">
                        <p>{notification.message}</p>
                        <button onClick={closeNotification}>{t("common.close")}</button>
                    </div>
                </div>
            )}

            {confirmModal.visible && (
                <div className="notification-modal">
                    <div className="notification-content">
                        <p>{confirmModal.message}</p>
                        <div className="confirm-buttons">
                            <button onClick={confirmRedeem} className="confirm-button">{t("common.confirm")}</button>
                            <button onClick={closeConfirmModal} className="discount-cancel-button">{t("common.cancel")}</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="discount-card-grid">
                {discounts.map(d => (
                    <div className="discount-card" key={d.discountID}>
                        <div className="discount-card-header">
                            <span className="code">{d.discountCode}</span>
                            <span className="percent">-{d.discountPercentage}%</span>
                        </div>

                        <p className="desc">{d.description || t("discounts.noDescription")}</p>

                        <div className="date-range">
                            <i className="far fa-calendar-alt"/> {format(d.startDate)} – {format(d.endDate)}
                        </div>

                        <div className="discount-extra-info">
                            <span className="discount-badge badge-point">
                                {d.pointCost > 0 ? t("discounts.pointsToRedeem", { points: d.pointCost }) : t("discounts.noPointsRequired")}
                            </span>
                        </div>

                        <button
                            className="discount-edit-button"
                            onClick={() => handleRedeem(d.discountCode, d.pointCost, d.discountID)}
                        >
                            {t("discounts.redeemCode")}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}