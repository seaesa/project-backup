import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const RenderPayment = ({
                           movieInfo,
                           showtimes,
                           selectedShowtime,
                           seats,
                           selectedSeats,
                           concessions,
                           concessionItems,
                           calculateTotal,
                           bookingInfo,
                           setBookingInfo,
                           isProcessingPayment,
                           setIsProcessingPayment,
                           setError,
                           navigate,
                           handlePayment,
                           API_BASE_URL,
                           userToken,
                       }) => {
    const [ticketDetails, setTicketDetails] = useState(null);
    const { t } = useTranslation();

    useEffect(() => {
        const fetchTicketDetails = async () => {
            if (!bookingInfo?.ticketId) return;
            try {
                const response = await axios.get(`${API_BASE_URL}/api/v1/tickets/${bookingInfo.ticketId}/details`, {
                    headers: { Authorization: `Bearer ${userToken}` },
                    withCredentials: true,
                });
                setTicketDetails(response.data);
            } catch (err) {
                console.error(t('payment.ticketDetailsError'), err);
                setError(t('payment.cannotLoadTicketDetails'));
            }
        };
        fetchTicketDetails();
    }, [bookingInfo?.ticketId, API_BASE_URL, userToken, setError, t]);

    if (!userToken) {
        alert(t('payment.loginRequired'));
        navigate('/login');
        return null;
    }

    const showtime = showtimes.find((st) => st.time === selectedShowtime);
    if (!showtime) {
        setError(t('payment.invalidShowtime'));
        alert(t('payment.errorInvalidShowtime'));
        setTimeout(() => setError(null), 3000);
        return null;
    }

    return (
        <div className="content-section">
            <div className="card">
                <div className="card-header">
                    <h2 className="section-title">{t('payment.bookingInfo')}</h2>
                </div>
                <div className="card-content">
                    <div className="movie-info-section">
                        <h3 className="movie-title">{movieInfo.title}</h3>
                        <div className="movie-info">
                            <div className="info-item">{movieInfo.cinema}</div>
                            <div className="info-item">{movieInfo.date}</div>
                            <div className="info-item">{movieInfo.time}</div>
                        </div>
                    </div>

                    <div className="section-divider"></div>
                    <div className="seat-section">
                        <h4 className="section-subtitle">{t('payment.selectedSeats')}</h4>
                        <div className="badge-container">
                            {ticketDetails?.seats?.length > 0 ? (
                                ticketDetails.seats.map((seat) => (
                                    <div key={seat.seatId} className="badge">
                                        {seat.seatNumber} ({seat.typeName})
                                    </div>
                                ))
                            ) : (
                                selectedSeats.map((seatId) => {
                                    const seat = seats.find((s) => s.seatId === seatId);
                                    return (
                                        <div key={seatId} className="badge">
                                            {seat?.seatNumber || 'N/A'}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {Object.keys(concessions).length > 0 && (
                        <>
                            <div className="section-divider"></div>
                            <div className="concession-section">
                                <h4 className="section-subtitle">{t('payment.concessions')}</h4>
                                <div className="item-list">
                                    {Object.entries(concessions).map(([itemId, quantity]) => {
                                        const item = concessionItems.find((item) => item.id === itemId);
                                        if (!item) return null;
                                        return (
                                            <div key={itemId} className="item-row">
                                                <span className="item-name">{item.name} x{quantity}</span>
                                                <span className="item-price">{(item.price * quantity).toLocaleString()}đ</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    )}

                    <div className="section-divider"></div>
                    <div className="total-section">
                        <div className="total-row">
                            <span className="total-label">{t('payment.total')}</span>
                            <span className="total-value final">{calculateTotal().toLocaleString()}đ</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="section-title">{t('payment.paymentMethod')}</h2>
                </div>
                <div className="card-content">
                    <div className="payment-container">
                        <button className="payment-btn" onClick={handlePayment} disabled={isProcessingPayment}>
                            <div className="payment-text">
                                <div className="payment-title">{t('payment.payosPayment')}</div>
                                <div className="payment-subtitle">{t('payment.payosSubtitle')}</div>
                            </div>
                        </button>
                        {isProcessingPayment && <div className="spinner">{t('payment.processing')}</div>}
                        <p className="payment-note">
                            {t('payment.payosNote')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RenderPayment;