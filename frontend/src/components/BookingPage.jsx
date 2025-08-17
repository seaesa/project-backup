import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/BookingPage.css";

export default function BookingPage() {
  const { t } = useTranslation();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [concessions, setConcessions] = useState({});
  const [selectedShowtime, setSelectedShowtime] = useState("");
  const [concessionItems, setConcessionItems] = useState([]);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [branches, setBranches] = useState([]);
  const [movie, setMovie] = useState(null);
  const [comboLoading, setComboLoading] = useState(true);
  const [comboError, setComboError] = useState(null);
  const [selectedCinema, setSelectedCinema] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [dateOptions, setDateOptions] = useState([]);
  const [allDiscounts, setAllDiscounts] = useState([]);
  const [appliedDiscountId, setAppliedDiscountId] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedRedeemedId, setAppliedRedeemedId] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const validDates = dateOptions.filter(
    (option) => new Date(option.value) >= new Date().setHours(0, 0, 0, 0)
  );
  const navigate = useNavigate();

  useEffect(() => {
    const quickBooking = localStorage.getItem("quickBookingInfo");
    const movieDetailBooking = localStorage.getItem("movieDetailBookingInfo");
    const movieSelection = localStorage.getItem("movieSelectionInfo");

    if (quickBooking) {
      const info = JSON.parse(quickBooking);
      setBookingInfo({
        movieId: info.movieId || null,
        movieTitle: info.movieTitle || info.movie || "Unknown Movie",
        cinema: info.cinema || "",
        date: info.date || "",
        type: "quick",
      });
      setSelectedCinema(
        info.cinema
          ? String(branches.find((b) => b.name === info.cinema)?.branchId || "")
          : ""
      );
      setSelectedDate(info.date || "");
      setCurrentStep(0);
      localStorage.removeItem("quickBookingInfo");
    } else if (movieDetailBooking) {
      const info = JSON.parse(movieDetailBooking);
      setBookingInfo({
        movieId: info.movieId || null,
        movieTitle: info.movieTitle || "Unknown Movie",
        type: "detail",
      });
      setCurrentStep(0);
      localStorage.removeItem("movieDetailBookingInfo");
    } else if (movieSelection) {
      const info = JSON.parse(movieSelection);
      setBookingInfo({
        movieId: info.movieId || null,
        movieTitle: info.movieTitle || "Unknown Movie",
        type: "selection",
      });
      setCurrentStep(0);
      localStorage.removeItem("movieSelectionInfo");
    } else {
      setError(t("booking.noBookingInfo"));
      setLoading(false);
    }

    const fetchBranches = async () => {
      try {
        const response = await axios.get(`/api/branches`, {
          withCredentials: true,
        });
        setBranches(response.data);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách rạp:", err);
        setError(t("booking.cannotLoadBranches"));
      }
    };

    fetchBranches();
  }, [navigate]);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!bookingInfo?.movieId) return;

      setLoading(true);
      try {
        const response = await axios.get(`/api/movies/${bookingInfo.movieId}`, {
          withCredentials: true,
        });
        setMovie(response.data);
      } catch (err) {
        setError("Không thể tải thông tin phim");
        console.error("Lỗi khi lấy thông tin phim:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [bookingInfo]);

  useEffect(() => {
    const fetchDates = async () => {
      if (!selectedCinema || !bookingInfo?.movieId) return;
      try {
        const response = await axios.get(`/api/showtimes`, {
          params: {
            movieId: bookingInfo.movieId,
            branchId: selectedCinema,
          },
          withCredentials: true,
        });

        const showtimes = response.data;
        const uniqueDates = [
          ...new Set(showtimes.map((item) => item.showDateTime.slice(0, 10))),
        ];

        const dayNames = [
          "Chủ nhật",
          "Thứ 2",
          "Thứ 3",
          "Thứ 4",
          "Thứ 5",
          "Thứ 6",
          "Thứ 7",
        ];
        const options = uniqueDates.map((dateStr) => {
          const d = new Date(dateStr);
          return {
            value: dateStr,
            label: `${dayNames[d.getDay()]} (${d.getDate()}/${
              d.getMonth() + 1
            })`,
          };
        });

        setDateOptions(options);
      } catch (err) {
        console.error("Lỗi khi tải ngày chiếu:", err);
        setDateOptions([]);
      }
    };

    fetchDates();
  }, [selectedCinema, bookingInfo?.movieId]);

  useEffect(() => {
    const fetchShowtimesAndSeats = async () => {
      if (!bookingInfo?.movieId || !selectedCinema || !selectedDate) return;

      setLoading(true);
      try {
        const response = await axios.get(`/api/showtimes/active`, {
          params: {
            movieId: bookingInfo.movieId,
            branchId: selectedCinema,
          },
          withCredentials: true,
        });

        const filteredShowtimes = response.data.filter((showtime) => {
          const showDate = new Date(showtime.showDateTime)
            .toISOString()
            .split("T")[0];
          return showDate === selectedDate;
        });

        const formattedShowtimes = filteredShowtimes.map((showtime) => ({
          time: `${new Date(showtime.showDateTime).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${
            showtime.endTime
              ? new Date(showtime.endTime).toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "..."
          }`,
          showtimeId: showtime.showtimeId,
        }));

        setShowtimes(formattedShowtimes);

        if (selectedShowtime) {
          const selectedShowtimeObj = formattedShowtimes.find(
            (st) => st.time === selectedShowtime
          );
          if (selectedShowtimeObj?.showtimeId) {
            const seatsResponse = await axios.get(`/api/seats/available`, {
              params: { showtimeId: selectedShowtimeObj.showtimeId },
              withCredentials: true,
            });
            const seatsWithPrice = seatsResponse.data.map((seat) => {
              if (!seat.typeName || !seatPrices[seat.typeName]) {
                console.error(
                  `Ghế không hợp lệ hoặc loại ghế ${seat.typeName} không được định nghĩa`
                );
                return { ...seat, price: 0 };
              }
              return {
                ...seat,
                price: seatPrices[seat.typeName] * (seat.priceMultiplier || 1),
              };
            });
            setSeats(seatsWithPrice.filter((seat) => seat.price > 0));
          }
        }
      } catch (err) {
        console.error("Lỗi khi lấy suất chiếu:", err);
        setError("Không thể tải danh sách suất chiếu");
      } finally {
        setLoading(false);
      }
    };

    fetchShowtimesAndSeats();
  }, [bookingInfo, selectedCinema, selectedDate, selectedShowtime]);

  useEffect(() => {
    const fetchCombos = async () => {
      if (!selectedCinema) return;

      const token = localStorage.getItem("userToken");
      if (!token) {
        alert("Bạn chưa đăng nhập");
        return;
      }

      setComboLoading(true);
      try {
        const response = await axios.get("/api/combos", {
          params: { branchId: selectedCinema },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const combos = response.data
          .filter((combo) => combo.status === "Active")
          .map((combo) => ({
            id: combo.comboId.toString(),
            name: combo.name,
            price: combo.price,
            description: combo.description,
            image: combo.image,
          }));

        setConcessionItems(combos);
      } catch (err) {
        console.error("Lỗi khi lấy combo:", err.response?.data || err.message);
        setComboError("Không thể tải danh sách combo");
      } finally {
        setComboLoading(false);
      }
    };

    fetchCombos();
  }, [selectedCinema]);

  useEffect(() => {
    const fetchDiscounts = async () => {
      try {
        const token = localStorage.getItem("userToken");
        const accountId = localStorage.getItem("accountId");
        if (!token || !accountId) return;

        const redeemedRes = await axios.get(
          `/api/discounts/redeemed?accountId=${accountId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        setAllDiscounts(redeemedRes.data.filter((d) => !d.isUsed));
      } catch (err) {
        console.error("Lỗi khi lấy mã giảm giá đã đổi:", err);
      }
    };

    fetchDiscounts();
  }, []);

  const movieInfo = {
    title: movie?.title || bookingInfo?.movieTitle || "Đang tải...",
    cinema:
      branches.find((b) => b.branchId === Number(selectedCinema))?.name ||
      bookingInfo?.cinema ||
      "",
    date: selectedDate || bookingInfo?.date || "",
    time: selectedShowtime,
  };

  const updateConcession = (itemId, change) => {
    const current = concessions[itemId] || 0;
    const newAmount = Math.max(0, current + change);

    if (newAmount === 0) {
      const newConcessions = { ...concessions };
      delete newConcessions[itemId];
      setConcessions(newConcessions);
    } else {
      setConcessions({ ...concessions, [itemId]: newAmount });
    }
  };

  const updateSeatAvailability = async (seatId, isAvailable, showtimeId) => {
    try {
      const response = await axios.put(
        `/api/seats/${seatId}/availability?showtimeId=${showtimeId}`,
        isAvailable,
        { withCredentials: true }
      );
      console.log("Cập nhật trạng thái ghế thành công:", response.data);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái ghế:", error);
      throw error;
    }
  };

  const handleShowtimeSelect = (showtime) => {
    setSelectedShowtime(showtime.time);
    setCurrentStep(1);
  };

  const calculateBaseTotal = () => {
    const countedPairs = new Set();
    let seatTotal = 0;

    selectedSeats.forEach((seatId) => {
      const seat = seats.find((s) => s.seatId === seatId);
      if (!seat) return;

      if (seat.pairGroupId) {
        if (countedPairs.has(seat.pairGroupId)) return;
        countedPairs.add(seat.pairGroupId);
        seatTotal += getSeatPrice(seat); // Đã là giá cho 1 cặp
      } else {
        seatTotal += getSeatPrice(seat);
      }
    });

    const concessionTotal = Object.entries(concessions).reduce(
      (total, [itemId, quantity]) => {
        const item = concessionItems.find((item) => item.id === itemId);
        return total + (item ? item.price * quantity : 0);
      },
      0
    );

    return seatTotal + concessionTotal;
  };

  const calculateTotal = () => {
    return calculateBaseTotal() - discountAmount;
  };

  const handlePayment = async () => {
    console.log("handlePayment được gọi");
    const userToken = localStorage.getItem("userToken");
    if (!userToken) {
      alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
      navigate("/login");
      return;
    }

    if (selectedSeats.length === 0) {
      setError("Vui lòng chọn ít nhất một ghế!");
      alert("Lỗi: Vui lòng chọn ít nhất một ghế!");
      setTimeout(() => setError(null), 3000);
      return;
    }

    const showtime = showtimes.find((st) => st.time === selectedShowtime);
    if (!showtime || !showtime.showtimeId) {
      setError("Suất chiếu không hợp lệ!");
      alert("Lỗi: Suất chiếu không hợp lệ!");
      setTimeout(() => setError(null), 3000);
      return;
    }

    const rawAccountId = localStorage.getItem("accountId");
    const accountId = Number(rawAccountId);
    if (!accountId || isNaN(accountId) || accountId <= 0) {
      setError("ID tài khoản không hợp lệ!");
      alert("Lỗi: ID tài khoản không hợp lệ! Vui lòng đăng nhập lại.");
      navigate("/login");
      setTimeout(() => setError(null), 3000);
      return;
    }

    setIsProcessingPayment(true);
    try {
      const ticketIds = [];
      const seatTotal = selectedSeats.reduce((total, seatId) => {
        const seat = seats.find((s) => s.seatId === seatId);
        if (!seat || !seatPrices[seat.typeName]) {
          throw new Error(
            `Ghế không hợp lệ: seatId ${seatId}, typeName ${seat?.typeName}`
          );
        }
        return total + getSeatPrice(seat);
      }, 0);

      const comboTotal = Object.entries(concessions).reduce(
        (total, [itemId, quantity]) => {
          const item = concessionItems.find((item) => item.id === itemId);
          return total + (item ? item.price * quantity : 0);
        },
        0
      );

      if (seatTotal <= 0) {
        throw new Error("Tổng giá ghế không hợp lệ: " + seatTotal);
      }

      const appliedDiscount = allDiscounts.find(
        (d) => d.redeemedId === appliedRedeemedId
      );
      const redeemedId = appliedDiscount ? appliedRedeemedId : null;
      const discountId = appliedDiscount ? appliedDiscount.discountId : null;

      if (appliedRedeemedId && !appliedDiscount) {
        throw new Error(
          "Mã giảm giá không hợp lệ: redeemedId=" + appliedRedeemedId
        );
      }

      // Giới hạn discountAmount
      const maxDiscount = seatTotal + comboTotal;
      const validDiscountAmount = Math.min(discountAmount, maxDiscount);

      console.log("Applied discount:", {
        redeemedId,
        discountId,
        validDiscountAmount,
      });

      for (const seatId of selectedSeats) {
        const seat = seats.find((s) => s.seatId === seatId);
        if (!seat || !seatPrices[seat.typeName]) {
          throw new Error(
            `Ghế không tồn tại hoặc không hợp lệ: seatId ${seatId}, typeName ${seat?.typeName}`
          );
        }
        const seatPrice = getSeatPrice(seat);
        if (seatPrice <= 0) {
          throw new Error("Giá ghế không hợp lệ cho seatId: " + seatId);
        }

        const comboId =
          Object.keys(concessions).length > 0
            ? parseInt(Object.keys(concessions)[0])
            : null;
        if (comboId && isNaN(comboId)) {
          throw new Error("ComboId không hợp lệ: " + comboId);
        }

        const comboPerSeat = comboTotal / selectedSeats.length || 0;
        const discountPerSeat = validDiscountAmount / selectedSeats.length || 0;
        const ticketPrice = Number(
          (seatPrice + comboPerSeat - discountPerSeat).toFixed(2)
        );

        console.log({
          seatId,
          seatPrice,
          comboPerSeat,
          discountPerSeat,
          ticketPrice,
        });

        if (isNaN(ticketPrice) || ticketPrice <= 0) {
          throw new Error(
            `Giá vé không hợp lệ cho seatId ${seatId}: ${ticketPrice}`
          );
        }

        const ticketCode = `TICKET-${Date.now()}-${seatId}`.slice(0, 36);
        const ticketData = {
          accountId: accountId,
          showtimeId: showtime.showtimeId,
          seatId: seatId,
          comboId: comboId,
          basePrice: ticketPrice,
          ticketCode: ticketCode,
          discountId: discountId,
          redeemedId: redeemedId,
        };

        console.log(
          "Ticket data being sent:",
          JSON.stringify(ticketData, null, 2)
        );

        const ticketResponse = await axios.post(`/api/v1/tickets`, ticketData, {
          headers: { Authorization: `Bearer ${userToken}` },
          withCredentials: true,
        });
        ticketIds.push(ticketResponse.data.ticketId);

        if (discountId && redeemedId) {
          console.log(
            `Gửi yêu cầu tạo ticket-discount cho ticketId: ${ticketResponse.data.ticketId}, discountId: ${discountId}`
          );
          await axios.post(
            `/api/v1/ticket-discounts`,
            {
              ticketId: ticketResponse.data.ticketId,
              discountId: discountId,
              discountAmount: discountPerSeat,
            },
            {
              headers: { Authorization: `Bearer ${userToken}` },
              withCredentials: true,
            }
          );
          console.log(
            `Đã tạo ticket-discount cho ticketId: ${ticketResponse.data.ticketId}`
          );
        }
      }

      const currentTimeString = String(Date.now());
      const orderCode = currentTimeString.slice(-6);

      const paymentRequest = {
        orderCode,
        amount: Math.round(seatTotal + comboTotal - validDiscountAmount),
        description: `Thanh toán vé ${movieInfo.title}`.slice(0, 25),
        returnUrl: `http://localhost:3000/payment-success`,
        cancelUrl: `http://localhost:3000/payment-cancel`,
        ticketIds,
        comboName:
          Object.keys(concessions).length > 0
            ? concessionItems.find(
                (item) => item.id === Object.keys(concessions)[0]
              )?.name
            : null,
        comboPrice: comboTotal > 0 ? comboTotal : null,
        accountId: Number(localStorage.getItem("accountId")),
        redeemedId: redeemedId,
      };

      console.log("paymentRequest:", JSON.stringify(paymentRequest, null, 2));
      const paymentResponse = await axios.post(
        `/api/v1/payments/initiate`,
        paymentRequest,
        {
          headers: { Authorization: `Bearer ${userToken}` },
          withCredentials: true,
        }
      );

      console.log(
        "paymentResponse:",
        JSON.stringify(paymentResponse.data, null, 2)
      );
      const { code, data, desc } = paymentResponse.data;
      if (code === "00" && data?.checkoutUrl) {
        const updatePromises = ticketIds.map((ticketId) =>
          axios.put(
            `/api/v1/tickets/${ticketId}/transaction`,
            { orderCode },
            {
              headers: { Authorization: `Bearer ${userToken}` },
              withCredentials: true,
            }
          )
        );
        await Promise.all(updatePromises);
        console.log("Đã cập nhật giao dịch cho tất cả ticketIds:", ticketIds);

        if (redeemedId) {
          try {
            console.log(
              `Gửi yêu cầu cập nhật isUsed cho redeemedId: ${redeemedId}`
            );
            const updateResponse = await axios.put(
              `/api/member-discounts/${redeemedId}/use`,
              { isUsed: true },
              {
                headers: { Authorization: `Bearer ${userToken}` },
                withCredentials: true,
              }
            );
            console.log(
              `Đã cập nhật isUsed cho redeemedId: ${redeemedId}`,
              JSON.stringify(updateResponse.data, null, 2)
            );
            setAllDiscounts(
              allDiscounts.filter(
                (discount) => discount.redeemedId !== redeemedId
              )
            );
            setAppliedRedeemedId(null);
            setDiscountAmount(0);
          } catch (err) {
            console.error(
              `Lỗi khi cập nhật trạng thái mã giảm giá (redeemedId: ${redeemedId}):`,
              err.response?.data || err.message
            );
            alert(
              `Thanh toán sẽ tiếp tục, nhưng không thể cập nhật mã giảm giá (ID: ${redeemedId}). Vui lòng liên hệ hỗ trợ.`
            );
          }
        } else {
          console.log("Không có redeemedId để cập nhật isUsed");
        }

        window.location.href = data.checkoutUrl;
      } else {
        throw new Error(desc || "Không thể tạo yêu cầu thanh toán");
      }
    } catch (err) {
      console.error("Lỗi khi tạo thanh toán:", err);
      const errorMessage = err.response?.data?.message || err.message;
      setError("Lỗi khi tạo thanh toán: " + errorMessage);
      alert("Lỗi: " + errorMessage);
      setIsProcessingPayment(false);
      setTimeout(() => setError(null), 3000);
      navigate("/payment-failure");
    }
  };

  const renderShowtimeSelection = () => (
    <div className="content-section">
      <div className="booking-card">
        <div className="booking-card-content">
          <h2 className="booking-movie-title">{movieInfo.title}</h2>
        </div>
      </div>

      <div className="booking-card">
        <div className="booking-card-header">
          <h2 className="booking-section-title">Chọn rạp chiếu</h2>
        </div>
        <div className="booking-card-content">
          <div className="booking-cinema-grid">
            {branches.length > 0 ? (
              branches.map((branch) => (
                <button
                  key={branch.branchId}
                  onClick={() => {
                    setSelectedCinema(String(branch.branchId));
                    setSelectedDate("");
                    setShowtimes([]);
                  }}
                  className={`booking-cinema-btn ${
                    selectedCinema === String(branch.branchId) ? "selected" : ""
                  }`}
                >
                  {branch.name}
                </button>
              ))
            ) : (
              <p>Đang tải danh sách rạp...</p>
            )}
          </div>
        </div>
      </div>

      {selectedCinema && (
        <div className="booking-card">
          <div className="booking-card-header">
            <h2 className="booking-section-title">Chọn ngày xem</h2>
          </div>
          <div className="booking-card-content">
            <div className="booking-date-grid">
              {validDates.length > 0 ? (
                validDates.map((option) => (
                  <button
                    key={option.value}
                    className={`date-btn ${
                      selectedDate === option.value ? "selected" : ""
                    }`}
                    onClick={() => setSelectedDate(option.value)}
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <p>Không có ngày chiếu hợp lệ.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedCinema && selectedDate && (
        <div className="booking-card">
          <div className="booking-card-header">
            <h2 className="booking-section-title">Chọn suất chiếu</h2>
          </div>
          <div className="booking-card-content">
            <div className="booking-showtime-grid">
              {loading ? (
                <p>Đang tải...</p>
              ) : error ? (
                <p>{error}</p>
              ) : showtimes.length > 0 ? (
                showtimes.map((showtime) => (
                  <button
                    key={showtime.time}
                    onClick={() => handleShowtimeSelect(showtime)}
                    className={`booking-showtime-btn ${
                      selectedShowtime === showtime.time ? "active" : ""
                    }`}
                  >
                    <span className="booking-time-value">{showtime.time}</span>
                  </button>
                ))
              ) : (
                <p>Không có suất chiếu nào</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const seatPrices = {
    "Ghế Thường": 80000,
    "Ghế VIP": 120000,
    "Ghế Đôi": 150000,
    "Ghế Khuyết tật": 45000,
  };

  const getSeatPrice = (seat) => {
    if (!seat || !seat.typeName || !seatPrices[seat.typeName]) {
      console.error(
        `Ghế không hợp lệ hoặc loại ghế ${seat?.typeName} không được định nghĩa`
      );
      return 0;
    }
    return seatPrices[seat.typeName] * (seat.priceMultiplier || 1);
  };

  const handleSeatClick = (clickedSeatId) => {
    const clickedSeat = seats.find((s) => s.seatId === clickedSeatId);
    if (!clickedSeat || !clickedSeat.isAvailable) return;

    // Trường hợp ghế đôi (có pairGroupId)
    if (clickedSeat.pairGroupId) {
      const pairSeats = seats.filter(
        (s) => s.pairGroupId === clickedSeat.pairGroupId
      );

      // Nếu không đủ 2 ghế đôi thì bỏ qua
      if (pairSeats.length !== 2) return;

      const [seat1, seat2] = pairSeats;

      // Kiểm tra nếu cả hai ghế đều đã chọn
      const bothSelected =
        selectedSeats.includes(seat1.seatId) &&
        selectedSeats.includes(seat2.seatId);

      let newSelected;
      if (bothSelected) {
        newSelected = selectedSeats.filter(
          (id) => id !== seat1.seatId && id !== seat2.seatId
        );
      } else {
        newSelected = [
          ...selectedSeats.filter(
            (id) => id !== seat1.seatId && id !== seat2.seatId
          ),
          seat1.seatId,
          seat2.seatId,
        ];
      }

      setSelectedSeats(newSelected);
      return;
    }

    // Trường hợp ghế đơn
    const isSelected = selectedSeats.includes(clickedSeatId);
    const newSelected = isSelected
      ? selectedSeats.filter((id) => id !== clickedSeatId)
      : [...selectedSeats, clickedSeatId];

    // Kiểm tra không để trống 1 ghế giữa (chỉ áp dụng cho ghế thường/VIP, không phải ghế đôi)
    const sameRowSeats = seats
      .filter((s) => s.seatRow === clickedSeat.seatRow)
      .sort((a, b) => a.seatColumn - b.seatColumn);

    const seatStatus = {};
    sameRowSeats.forEach((s) => {
      if (!s.isAvailable) {
        seatStatus[s.seatColumn] = "BOOKED";
      } else if (newSelected.includes(s.seatId)) {
        seatStatus[s.seatColumn] = "SELECTED";
      } else {
        seatStatus[s.seatColumn] = "AVAILABLE";
      }
    });

    const isCouple = (s) => s.pairGroupId != null;

    for (let i = 1; i < sameRowSeats.length - 1; i++) {
      const left = sameRowSeats[i - 1];
      const mid = sameRowSeats[i];
      const right = sameRowSeats[i + 1];

      if (isCouple(left) || isCouple(mid) || isCouple(right)) continue;

      const leftStatus = seatStatus[left.seatColumn];
      const midStatus = seatStatus[mid.seatColumn];
      const rightStatus = seatStatus[right.seatColumn];

      if (
        midStatus === "AVAILABLE" &&
        (leftStatus === "BOOKED" || leftStatus === "SELECTED") &&
        (rightStatus === "BOOKED" || rightStatus === "SELECTED")
      ) {
        alert(
          `Không được để trống ghế giữa (hàng ${mid.seatRow}, cột ${mid.seatColumn})`
        );
        return;
      }
    }

    setSelectedSeats(newSelected);
  };

  const getSeatRows = () => {
    const rows = {};
    const usedPairGroups = new Set();

    seats.forEach((seat) => {
      const row = seat.seatRow;
      if (!rows[row]) rows[row] = [];

      if (seat.pairGroupId) {
        // Nếu đã xử lý cặp này rồi thì bỏ qua
        if (usedPairGroups.has(seat.pairGroupId)) return;

        // Tìm ghế còn lại trong cặp
        const pairSeat = seats.find(
          (s) =>
            s.pairGroupId === seat.pairGroupId &&
            s.seatId !== seat.seatId &&
            s.seatRow === seat.seatRow
        );

        if (pairSeat) {
          const coupleSeat = {
            seatId: `${seat.seatId}-${pairSeat.seatId}`,
            seatRow: seat.seatRow,
            seatNumber: `${seat.seatNumber.slice(
              1
            )}-${pairSeat.seatNumber.slice(1)}`,
            typeName: "Ghế Đôi",
            isAvailable: seat.isAvailable && pairSeat.isAvailable,
            lockedUntil: seat.lockedUntil || pairSeat.lockedUntil,
            price: getSeatPrice(seat) + getSeatPrice(pairSeat),
          };
          rows[row].push(coupleSeat);
          usedPairGroups.add(seat.pairGroupId);
        } else {
          // Không tìm thấy ghế cặp → thêm vào như thường
          rows[row].push(seat);
        }
      } else {
        rows[row].push(seat);
      }
    });

    // Sắp xếp các ghế trong mỗi hàng
    Object.keys(rows).forEach((row) => {
      rows[row].sort((a, b) => {
        const numA = parseInt(
          a.seatNumber.split("-")[0] || a.seatNumber.slice(1)
        );
        const numB = parseInt(
          b.seatNumber.split("-")[0] || b.seatNumber.slice(1)
        );
        return numA - numB;
      });
    });

    return rows;
  };

  const seatTypeClassMap = {
    "Ghế Thường": "regular",
    "Ghế VIP": "vip",
    "Ghế Đôi": "couple",
    "Ghế Khuyết tật": "disabled",
  };

  const renderSeat = (seat) => {
    if (!seat || !seat.typeName) return null;

    const seatTypeClass = seatTypeClassMap[seat.typeName];
    if (!seatTypeClass || !seatPrices[seat.typeName]) {
      console.warn(`Loại ghế không hỗ trợ hoặc không có giá: ${seat.typeName}`);
      return null;
    }

    const isOccupied =
      !seat.isAvailable ||
      (seat.lockedUntil && new Date(seat.lockedUntil) > new Date());

    const isCouple = String(seat.seatId).includes("-");

    let isSelected;
    if (isCouple) {
      const [id1, id2] = String(seat.seatId).split("-");
      isSelected =
        selectedSeats.includes(parseInt(id1)) &&
        selectedSeats.includes(parseInt(id2));
    } else {
      isSelected = selectedSeats.includes(seat.seatId);
    }

    let seatClass = "seat";
    if (isOccupied) {
      seatClass += " occupied";
    } else if (isSelected) {
      seatClass += " selected";
    } else {
      seatClass += ` ${seatTypeClass}`;
    }

    const seatNumberDisplay = seat.seatNumber.includes("-")
      ? seat.seatNumber
      : seat.seatNumber.slice(1);

    const realSeatId = isCouple
      ? parseInt(String(seat.seatId).split("-")[0])
      : seat.seatId;

    return (
      <button
        key={seat.seatId}
        className={seatClass}
        onClick={() => handleSeatClick(realSeatId)}
        disabled={isOccupied}
        title={`${seat.seatRow}${seatNumberDisplay} - ${seat.typeName} (${
          seat.price?.toLocaleString() || getSeatPrice(seat).toLocaleString()
        }đ)`}
      >
        <span className="seat-number">{seatNumberDisplay}</span>
      </button>
    );
  };

  const renderSeatSelection = () => {
    const seatRows = getSeatRows();
    const seatTypes = [...new Set(seats.map((seat) => seat.typeName))];

    return (
      <div className="content-section">
        <div className="booking-card">
          <div className="booking-card-content">
            <h2 className="booking-movie-title">{movieInfo.title}</h2>
            <div className="booking-movie-info">
              <div className="info-item">{movieInfo.cinema}</div>
              <div className="info-item">{movieInfo.date}</div>
              <div className="info-item">{movieInfo.time}</div>
            </div>
          </div>
        </div>

        <div className="screen-container">
          <div className="screen-bar"></div>
          <p className="screen-label">Màn hình</p>
        </div>

        <div className="booking-card">
          <div className="booking-card-content">
            <div className="seat-layout">
              {loading ? (
                <p>Đang tải ghế...</p>
              ) : error ? (
                <p>{error}</p>
              ) : Object.keys(seatRows).length > 0 ? (
                Object.keys(seatRows).map((row) => (
                  <div key={row} className="seat-row-container">
                    <span className="row-label">{row}</span>
                    <div className="seat-row">
                      {seatRows[row].map((seat) => renderSeat(seat))}
                    </div>
                  </div>
                ))
              ) : (
                <p>Không có ghế nào</p>
              )}
            </div>
          </div>
        </div>

        <div className="seat-legend">
          {seatTypes.map((type) => (
            <div key={type} className="legend-item">
              <div
                className={`legend-color ${
                  seatTypeClassMap[type] || "unknown"
                }`}
              ></div>
              <span className="legend-text">
                {type} ({(seatPrices[type] || 0).toLocaleString()}đ)
              </span>
            </div>
          ))}
          <div className="legend-item">
            <div className="legend-color occupied"></div>
            <span className="legend-text">Đã đặt</span>
          </div>
          <div className="legend-item">
            <div className="legend-color selected"></div>
            <span className="legend-text">Đang chọn</span>
          </div>
        </div>

        {selectedSeats.length > 0 && (
          <div className="booking-card">
            <div className="booking-card-content">
              <h3 className="booking-section-title">Ghế đã chọn</h3>
              <div className="badge-container">
                {(() => {
                  const displayedPairs = new Set();
                  return selectedSeats
                    .filter((seatId) => {
                      const seat = seats.find((s) => s.seatId === seatId);
                      if (!seat) return false;
                      if (seat.pairGroupId) {
                        if (displayedPairs.has(seat.pairGroupId)) return false;
                        displayedPairs.add(seat.pairGroupId);
                        return true;
                      }
                      return true;
                    })
                    .map((seatId) => {
                      const seat = seats.find((s) => s.seatId === seatId);
                      if (!seat) return null;

                      if (seat.pairGroupId) {
                        const pairSeats = seats.filter(
                          (s) => s.pairGroupId === seat.pairGroupId
                        );
                        const seatNames = pairSeats
                          .map((s) => `${s.seatRow}${s.seatNumber.slice(1)}`)
                          .join("-");
                        return (
                          <div key={seat.pairGroupId} className="booking-badge">
                            {seatNames} - {getSeatPrice(seat).toLocaleString()}đ
                          </div>
                        );
                      } else {
                        return (
                          <div key={seatId} className="booking-badge">
                            {seat.seatRow}
                            {seat.seatNumber.slice(1)} -{" "}
                            {getSeatPrice(seat).toLocaleString()}đ
                          </div>
                        );
                      }
                    });
                })()}
              </div>
              <div className="total-row">
                <span className="total-label">Tổng tiền ghế:</span>
                <span className="total-value">
                  {(() => {
                    const countedPairs = new Set();
                    const total = selectedSeats.reduce((sum, seatId) => {
                      const seat = seats.find((s) => s.seatId === seatId);
                      if (!seat) return sum;

                      if (seat.pairGroupId) {
                        if (countedPairs.has(seat.pairGroupId)) return sum;
                        countedPairs.add(seat.pairGroupId);
                        return sum + getSeatPrice(seat);
                      }

                      return sum + getSeatPrice(seat);
                    }, 0);
                    return total.toLocaleString() + "đ";
                  })()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderConcessions = () => (
    <div className="content-section">
      <div className="booking-card">
        <div className="booking-card-header">
          <h2 className="booking-section-title">Bắp nước & Combo</h2>
          <p className="booking-section-subtitle">
            Chọn thêm bắp nước để thưởng thức phim (tùy chọn)
          </p>
        </div>
        <div className="booking-card-content">
          <div className="booking-concession-grid">
            {comboLoading ? (
              <p>Đang tải combo...</p>
            ) : comboError ? (
              <p>{comboError}</p>
            ) : concessionItems.length > 0 ? (
              concessionItems.map((item) => (
                <div key={item.id} className="booking-concession-item">
                  <div className="booking-card-content">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="booking-concession-image"
                    />
                    <h4 className="booking-item-title">{item.name}</h4>
                    <p className="booking-item-price">
                      {item.price.toLocaleString()}đ
                    </p>
                    <p className="booking-item-description">
                      {item.description}
                    </p>
                    <div className="quantity-control">
                      <button
                        className="quantity-btn minus"
                        onClick={() => updateConcession(item.id, -1)}
                        disabled={!concessions[item.id]}
                      >
                        <span role="img" aria-label="minus">
                          -
                        </span>
                      </button>
                      <span className="quantity-value">
                        {concessions[item.id] || 0}
                      </span>
                      <button
                        className="quantity-btn plus"
                        onClick={() => updateConcession(item.id, 1)}
                      >
                        <span role="img" aria-label="plus">
                          +
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p>Không có combo nào khả dụng</p>
            )}
          </div>
        </div>
      </div>

      {Object.keys(concessions).length > 0 && (
        <div className="booking-card">
          <div className="booking-card-content">
            <h3 className="booking-section-title">Bắp nước đã chọn</h3>
            <div className="booking-item-list">
              {Object.entries(concessions).map(([itemId, quantity]) => {
                const item = concessionItems.find((item) => item.id === itemId);
                if (!item) return null;
                return (
                  <div key={itemId} className="item-row">
                    <span className="booking-item-name">
                      {item.name} x{quantity}
                    </span>
                    <span className="booking-item-price">
                      {(item.price * quantity).toLocaleString()}đ
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const handleApplyDiscount = (redeemedId, percentage, isUsed) => {
    if (isUsed) {
      alert("Mã giảm giá này đã được sử dụng!");
      return;
    }
    console.log("Áp dụng mã giảm:", redeemedId, percentage);
    const baseTotal = calculateBaseTotal();
    const discountValue = Math.min(
      Math.round((baseTotal * percentage) / 100),
      baseTotal // Không cho phép giảm giá vượt quá tổng giá
    );
    setAppliedRedeemedId(redeemedId);
    setDiscountAmount(discountValue);
  };

  const renderPayment = () => {
    const userToken = localStorage.getItem("userToken");
    if (!userToken) {
      alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
      navigate("/login");
      return null;
    }

    return (
      <div className="content-section">
        <div className="booking-card">
          <div className="booking-card-header">
            <h2 className="booking-section-title">Thông tin đặt vé</h2>
          </div>
          <div className="booking-card-content">
            <div className="movie-info-section">
              <h3 className="booking-movie-title">{movieInfo.title}</h3>
              <div className="booking-movie-info">
                <div className="info-item">{movieInfo.cinema}</div>
                <div className="info-item">{movieInfo.date}</div>
                <div className="info-item">{movieInfo.time}</div>
              </div>
            </div>

            <div className="section-divider"></div>
            <div className="seat-section">
              <h4 className="booking-section-subtitle">Ghế đã chọn:</h4>
              <div className="badge-container">
                {selectedSeats.map((seatId) => {
                  const seat = seats.find((s) => s.seatId === seatId);
                  return (
                    <div key={seatId} className="badge">
                      {seat?.seatRow}
                      {seat?.seatNumber.slice(1)}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="section-divider"></div>
            <div className="discount-section">
              <h4 className="booking-section-subtitle">Chọn mã giảm giá:</h4>
              <div className="discount-options">
                <label>
                  <input
                    type="radio"
                    name="discount"
                    value=""
                    checked={appliedRedeemedId === null}
                    onChange={() => {
                      setAppliedRedeemedId(null);
                      setDiscountAmount(0);
                    }}
                  />
                  Không áp dụng mã giảm giá
                </label>

                {allDiscounts.map((discount) => (
                  <label key={discount.redeemedId}>
                    <input
                      type="radio"
                      name="discount"
                      value={discount.redeemedId}
                      checked={
                        String(appliedRedeemedId) ===
                        String(discount.redeemedId)
                      }
                      onChange={(e) => {
                        const selectedId = parseInt(e.target.value, 10);
                        handleApplyDiscount(
                          selectedId,
                          discount.discountPercentage,
                          discount.isUsed
                        );
                      }}
                    />
                    {discount.discountCode} - {discount.discountPercentage}%
                  </label>
                ))}
              </div>
            </div>

            {Object.keys(concessions).length > 0 && (
              <>
                <div className="section-divider"></div>
                <div className={"concession-section"}>
                  <h4 className="booking-section-subtitle">Bắp nước:</h4>
                  <div className="booking-item-list">
                    {Object.entries(concessions).map(([itemId, quantity]) => {
                      const item = concessionItems.find(
                        (item) => item.id === itemId
                      );
                      if (!item) return null;
                      return (
                        <div key={itemId} className="item-row">
                          <span className="booking-item-name">
                            {item.name} x{quantity}
                          </span>
                          <span className="booking-item-price">
                            {(item.price * quantity).toLocaleString()}đ
                          </span>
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
                <span className="total-label">Tổng cộng:</span>
                <span className="total-value final">
                  {calculateTotal().toLocaleString()}đ
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="booking-card">
          <div className="booking-card-header">
            <h2 className="booking-section-title">Phương thức thanh toán</h2>
          </div>
          <div className="booking-card-content">
            <div className="payment-container">
              <button
                className="payment-btn"
                onClick={handlePayment}
                disabled={isProcessingPayment}
              >
                <div className="payment-text">
                  <div className="payment-title">Thanh toán PayOS</div>
                  <div className="payment-subtitle">
                    Ví điện tử, thẻ ngân hàng, QR Code
                  </div>
                </div>
              </button>
              {isProcessingPayment && (
                <div className="spinner">Đang xử lý...</div>
              )}
              <p className="payment-note">
                Bạn sẽ được chuyển đến trang thanh toán PayOS để hoàn tất giao
                dịch
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 0:
        return "Chọn rạp, ngày & suất chiếu";
      case 1:
        return "Chọn ghế";
      case 2:
        return "Bắp nước";
      case 3:
        return "Thanh toán";
      default:
        return "";
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-container">
        <div className="progress-steps">
          <div className={`step ${currentStep >= 0 ? "active" : ""}`}>
            <div className={`step-circle ${currentStep >= 0 ? "active" : ""}`}>
              1
            </div>
            <span className="step-label">Rạp, ngày & suất chiếu</span>
          </div>
          <div className={`step-line ${currentStep > 0 ? "active" : ""}`}></div>
          <div className={`step ${currentStep >= 1 ? "active" : ""}`}>
            <div className={`step-circle ${currentStep >= 1 ? "active" : ""}`}>
              2
            </div>
            <span className="step-label">Chọn ghế</span>
          </div>
          <div className={`step-line ${currentStep > 1 ? "active" : ""}`}></div>
          <div className={`step ${currentStep >= 2 ? "active" : ""}`}>
            <div className={`step-circle ${currentStep >= 2 ? "active" : ""}`}>
              3
            </div>
            <span className="step-label">Bắp nước</span>
          </div>
          <div className={`step-line ${currentStep > 2 ? "active" : ""}`}></div>
          <div className={`step ${currentStep >= 3 ? "active" : ""}`}>
            <div className={`step-circle ${currentStep >= 3 ? "active" : ""}`}>
              4
            </div>
            <span className="step-label">Thanh toán</span>
          </div>
        </div>

        <div className="step-content">
          {currentStep === 0 && renderShowtimeSelection()}
          {currentStep === 1 && renderSeatSelection()}
          {currentStep === 2 && renderConcessions()}
          {currentStep === 3 && renderPayment()}
        </div>

        <div className="navigation">
          <button
            className="nav-btn back"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            Quay lại
          </button>

          <div className="total-display">
            <div className="total-amount">
              {calculateTotal().toLocaleString()}đ
            </div>
            <div className="total-label">Tổng thanh toán</div>
          </div>

          {currentStep < 3 ? (
            <button
              className="nav-btn next"
              onClick={() => setCurrentStep(currentStep + 1)}
              disabled={
                (currentStep === 0 &&
                  (!selectedCinema || !selectedDate || !selectedShowtime)) ||
                (currentStep === 1 && selectedSeats.length === 0)
              }
            >
              Tiếp tục
            </button>
          ) : (
            <button
              className="nav-btn next"
              onClick={handlePayment}
              disabled={isProcessingPayment}
            >
              Thanh toán PayOS
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
