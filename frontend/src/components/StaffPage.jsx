import React, { useState, useEffect } from "react";
import axios from "axios";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useTranslation } from "react-i18next";
import "../style/StaffDashboard.css";
import "../style/BookingPage.css";
import {
  Search,
  Check,
  Eye,
  Pencil,
  Ticket,
  Tag,
  MapPin,
  Clock,
  DollarSign,
  Film,
  QrCode,
} from "lucide-react";

const StaffPage = ({ match }) => {
  const { t } = useTranslation();
  const API_BASE_URL = "http://localhost:8080";
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTicket, setSearchTicket] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [dateOptions, setDateOptions] = useState([]);
  const [concessions, setConcessions] = useState({});
  const [phoneNumber, setPhoneNumber] = useState("");
  const [membershipInfo, setMembershipInfo] = useState(null);
  const [allDiscounts, setAllDiscounts] = useState([]);
  const [appliedRedeemedId, setAppliedRedeemedId] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [qrError, setQrError] = useState(null);
  const [movies, setMovies] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [seats, setSeats] = useState([]);
  const [todayStats, setTodayStats] = useState({
    ticketsSold: 0,
    revenue: 0,
    customersServed: 0,
    averageRating: 0,
  });
  const [concessionItems, setConcessionItems] = useState([]);
  const [comboLoading, setComboLoading] = useState(true);
  const [comboError, setComboError] = useState(null);
  const [showComboForm, setShowComboForm] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [newCombo, setNewCombo] = useState({
    name: "",
    price: "",
    description: "",
    status: "Active",
    image: "",
    branchId: null,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isFromSearch, setIsFromSearch] = useState(false);

  // Hàm ánh xạ trạng thái sang ngôn ngữ hiện tại
  const mapStatusToCurrentLanguage = (status) => {
    switch (status) {
      case "confirmed":
        return t("staff.confirmed");
      case "pending":
        return t("staff.pending");
      case "cancelled":
        return t("staff.cancelled");
      case "paid":
        return t("staff.paid");
      default:
        return status;
    }
  };

  // Hàm mở modal chi tiết vé
  const openDetailModal = (ticket, fromSearch = false) => {
    const ticketData = {
      id: ticket.id,
      ticketCode: ticket.ticketCode || ticket.transactionId,
      customer: ticket.customer || "-",
      phone: ticket.phone || "-",
      movie: ticket.movie || "-",
      transactionId: ticket.transactionId || "-",
      showtime: ticket.showtime || "-",
      room: ticket.room || "-",
      seats: ticket.seats || ["-"],
      total: ticket.total || 0,
      status: ticket.status ? ticket.status.toLowerCase() : "pending", // Chuẩn hóa status
      time: ticket.time || "-",
    };
    console.log(
      "Opening modal with ticket data:",
      ticketData,
      "isFromSearch:",
      fromSearch
    ); // Debug
    setSelectedTicket(ticketData);
    setIsFromSearch(fromSearch);
    setShowDetailModal(true);
  };

  // Hàm đóng modal
  const closeDetailModal = () => {
    setSelectedTicket(null);
    setIsFromSearch(false);
    setShowDetailModal(false);
  };

  const TicketDetailModal = ({
    visible,
    onClose,
    ticket,
    onConfirm,
    showConfirmButton,
  }) => {
    if (!visible || !ticket) return null;

    const seatsDisplay = Array.isArray(ticket.seats)
      ? ticket.seats.join(", ")
      : "-";

    console.log("Modal props:", {
      showConfirmButton,
      ticketStatus: ticket.status,
    }); // Debug

    return (
      <div
        className="modal-overlay"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-detail-title"
      >
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <header className="modal-header">
            <h3 id="ticket-detail-title" className="modal-title">
              {t("staff.ticketDetails")}
            </h3>
            <button
              className="close-button"
              onClick={onClose}
              aria-label={t("staff.closeWindow")}
            >
              ×
            </button>
          </header>
          <section className="ticket-info">
            <dl>
              <dt>{t("staff.customerName")}:</dt>
              <dd>{ticket.customer || "-"}</dd>
              <dt>{t("staff.phoneNumber")}:</dt>
              <dd>{ticket.phone || "-"}</dd>
              <dt>{t("staff.ticketCode")}:</dt>
              <dd>{ticket.transactionId || "-"}</dd>
              <dt>{t("staff.seatNumbers")}:</dt>
              <dd>{seatsDisplay}</dd>
              <dt>{t("staff.movie")}:</dt>
              <dd>{ticket.movie || "-"}</dd>
              <dt>{t("staff.showtime")}:</dt>
              <dd>{ticket.showtime || "-"}</dd>
              <dt>{t("staff.room")}:</dt>
              <dd>{ticket.room || "-"}</dd>
              <dt>{t("staff.status")}:</dt>
              <dd>{mapStatusToCurrentLanguage(ticket.status) || "-"}</dd>
              <dt>{t("staff.bookingTime")}:</dt>
              <dd>{ticket.time || "-"}</dd>
              <dt>{t("staff.totalPrice")}:</dt>
              <dd>{ticket.total.toLocaleString()}đ</dd>
            </dl>
          </section>
          {showConfirmButton &&
            (ticket.status === "pending" || ticket.status === "paid") && (
              <footer className="modal-footer">
                <button
                  onClick={() => onConfirm(ticket.id)}
                  className="add-button"
                >
                  <Check /> {t("staff.confirmTicket")}
                </button>
              </footer>
            )}
        </div>
      </div>
    );
  };

  const seatPrices = {
    "Ghế Thường": 80000,
    "Ghế VIP": 120000,
    "Ghế Đôi": 150000,
    "Ghế Khuyết tật": 45000,
  };

  const seatTypeClassMap = {
    "Ghế Thường": "regular",
    "Ghế VIP": "vip",
    "Ghế Đôi": "couple",
    "Ghế Khuyết tật": "disabled",
  };

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    const sessionData = localStorage.getItem("userSession");

    if (!token || !sessionData) {
      window.location.href = "/login";
      return;
    }

    const session = JSON.parse(sessionData);
          if (session.role !== "staff") {
        alert(t("staff.noAccess"));
        window.location.href = "/";
        return;
      }

    const fetchMovies = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/api/movies`, {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            status: "NOW_SHOWING",
            branchId: session.branchId,
            page: 0,
            size: 10,
            sortBy: "title",
            sortDir: "asc",
          },
          withCredentials: true,
        });
        const moviesData = response.data.content.map((movie) => ({
          id: movie.movieId,
          title: movie.title || "Không có tiêu đề",
          room: "",
          nextShowtime: "",
          duration: movie.duration
            ? `${movie.duration} phút`
            : "Không xác định",
          ageRating: movie.ageRating || "T13",
          availableSeats: 0,
          totalSeats: 0,
          price: movie.basePrice || 120000,
        }));
        setMovies(moviesData);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách phim:", err);
        setError("Không thể tải danh sách phim. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    const fetchCombos = async () => {
      setComboLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/api/combos`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { branchId: session.branchId },
          withCredentials: true,
        });
        const combos = response.data.map((combo) => ({
          id: combo.comboId.toString(),
          name: combo.name || "Combo không tên",
          price: Number(combo.price) || 0,
          description: combo.description || "",
          status: combo.status || "Active",
          image: combo.image || "/placeholder.svg?height=100&width=100",
          branchId: combo.branchId || session.branchId,
        }));
        setConcessionItems(combos);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách combo:", err);
        setComboError(
          err.response?.data?.error ||
            "Không thể tải danh sách combo. Vui lòng thử lại sau."
        );
      } finally {
        setComboLoading(false);
      }
    };

    fetchMovies();
    fetchCombos();
  }, []);

  useEffect(() => {
    if (showQrScanner) {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
        },
        false
      );

      scanner.render(
        (decodedText) => {
          setSearchTicket(decodedText);
          const filtered = recentBookings.find((ticket) => {
            if (!ticket.transactionId) {
              console.warn(`Vé có ID ${ticket.id} không có transactionId`);
              return false;
            }
            return (
              ticket.transactionId.toLowerCase() ===
              decodedText.trim().toLowerCase()
            );
          });
          if (filtered) {
            console.log("QR scanned ticket:", filtered); // Debug vé từ QR
            openDetailModal(filtered, true); // Đảm bảo isFromSearch = true
                  } else {
          alert(t("staff.ticketNotFoundQR"));
          fetchTickets();
        }
          setShowQrScanner(false);
          scanner.clear();
        },
        (error) => {
                  setQrError(t("staff.qrScanError"));
        }
      );

      return () => scanner.clear();
    }
  }, [showQrScanner, recentBookings]);

  const fetchDates = async (movieId, branchId) => {
    try {
      const token = localStorage.getItem("userToken");
      const response = await axios.get(`${API_BASE_URL}/api/showtimes`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { movieId, branchId },
        withCredentials: true,
      });

      const uniqueDates = [
        ...new Set(response.data.map((item) => item.showDateTime.slice(0, 10))),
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
          label: `${dayNames[d.getDay()]} (${d.getDate()}/${d.getMonth() + 1})`,
        };
      });

      setDateOptions(
        options.filter(
          (option) => new Date(option.value) >= new Date().setHours(0, 0, 0, 0)
        )
      );
      if (options.length > 0) {
        setSelectedDate(options[0].value);
      }
    } catch (err) {
      console.error("Lỗi khi lấy ngày chiếu:", err);
      setError("Không thể tải ngày chiếu. Vui lòng thử lại sau.");
    }
  };

  const fetchShowtimesAndSeats = async (movieId, branchId, date) => {
    if (!movieId || !branchId || !date) {
      setShowtimes([]);
      setSeats([]);
      setSelectedSeats([]); // Reset ghế đã chọn
      return {
        availableSeats: 0,
        totalSeats: 0,
        showtimeId: null,
      };
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("userToken");
      // Lấy danh sách suất chiếu
      const response = await axios.get(`${API_BASE_URL}/api/showtimes/active`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { movieId, branchId },
        withCredentials: true,
      });

      const filteredShowtimes = response.data.filter((showtime) => {
        const showDate = new Date(showtime.showDateTime)
          .toISOString()
          .split("T")[0];
        return showDate === date;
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
        auditoriumId: showtime.auditoriumId,
        room: showtime.auditoriumName || "Chưa xác định",
      }));

      setShowtimes(formattedShowtimes);

      let availableSeats = 0;
      let totalSeats = 0;
      let showtimeId = null;

      // Chọn suất chiếu mặc định hoặc suất chiếu đã chọn
      const defaultShowtime = selectedShowtime
        ? formattedShowtimes.find((st) => st.time === selectedShowtime.time)
        : formattedShowtimes[0];

      if (defaultShowtime?.showtimeId) {
        showtimeId = defaultShowtime.showtimeId;
        // Lấy danh sách ghế
        const seatsResponse = await axios.get(
          `${API_BASE_URL}/api/seats/available?showtimeId=${defaultShowtime.showtimeId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        const seatsWithPrice = seatsResponse.data.map((seat) => {
          if (!seat.typeName || !seatPrices[seat.typeName]) {
            console.warn(
              `Ghế không hợp lệ hoặc loại ghế ${seat.typeName} không được định nghĩa`
            );
            return { ...seat, price: 0 };
          }
          return {
            ...seat,
            price: seatPrices[seat.typeName] * (seat.priceMultiplier || 1),
          };
        });

        const validSeats = seatsWithPrice.filter((seat) => seat.price > 0);
        setSeats(validSeats);
        setSelectedSeats([]); // Reset ghế đã chọn khi tải ghế mới
        availableSeats = validSeats.length;
        totalSeats = seatsResponse.data.length;

        if (!selectedShowtime) {
          setSelectedShowtime(defaultShowtime);
        }

        // Cập nhật currentBooking
        setCurrentBooking((prev) => ({
          ...prev,
          movie: {
            ...prev.movie,
            room: defaultShowtime.room,
            nextShowtime: defaultShowtime.time,
            availableSeats,
            totalSeats,
          },
          showtimeId,
        }));
      } else {
        setSeats([]);
        setSelectedSeats([]);
      }

      return {
        availableSeats,
        totalSeats,
        showtimeId,
      };
    } catch (err) {
      console.error("Lỗi khi lấy suất chiếu hoặc ghế:", err);
      setError(
        "Không thể tải danh sách suất chiếu hoặc ghế. Vui lòng thử lại sau."
      );
      setShowtimes([]);
      setSeats([]);
      setSelectedSeats([]);
      return {
        availableSeats: 0,
        totalSeats: 0,
        showtimeId: null,
      };
    } finally {
      setLoading(false);
    }
  };

  // Hàm xử lý chọn suất chiếu
  const handleShowtimeSelection = async (showtime) => {
    setSelectedShowtime(showtime);
    setLoading(true);
    try {
      const token = localStorage.getItem("userToken");
      const seatsResponse = await axios.get(
        `${API_BASE_URL}/api/seats/available?showtimeId=${showtime.showtimeId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      const seatsWithPrice = seatsResponse.data.map((seat) => {
        if (!seat.typeName || !seatPrices[seat.typeName]) {
          console.warn(
            `Ghế không hợp lệ hoặc loại ghế ${seat.typeName} không được định nghĩa`
          );
          return { ...seat, price: 0 };
        }
        return {
          ...seat,
          price: seatPrices[seat.typeName] * (seat.priceMultiplier || 1),
        };
      });

      const validSeats = seatsWithPrice.filter((seat) => seat.price > 0);
      setSeats(validSeats);
      setSelectedSeats([]); // Reset ghế đã chọn
      setCurrentBooking((prev) => ({
        ...prev,
        movie: {
          ...prev.movie,
          room: showtime.room,
          nextShowtime: showtime.time,
          availableSeats: validSeats.length,
          totalSeats: seatsResponse.data.length,
        },
        showtimeId: showtime.showtimeId,
      }));
    } catch (err) {
      console.error("Lỗi khi lấy ghế cho suất chiếu:", err);
      setError("Không thể tải danh sách ghế. Vui lòng thử lại sau.");
      setSeats([]);
      setSelectedSeats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartBooking = async (movie) => {
    setSelectedMovie(movie);
    const session = JSON.parse(localStorage.getItem("userSession"));
    setSelectedDate(""); // Đặt lại ngày
    setSelectedShowtime(null);
    setShowtimes([]);
    setSeats([]);
    setSelectedSeats([]);
    setConcessions({});
    setPhoneNumber("");
    setMembershipInfo(null);
    setAllDiscounts([]);
    setAppliedRedeemedId(null);
    setDiscountAmount(0);

    // Gọi fetchDates để lấy danh sách ngày
    await fetchDates(movie.id, session.branchId);

    // Khởi tạo currentBooking với giá trị mặc định
    setCurrentBooking({
      movie: {
        ...movie,
        room: "",
        nextShowtime: "",
        availableSeats: 0,
        totalSeats: 0,
      },
      seats: [],
      concessions: {},
      total: 0,
      showtimeId: null,
      availableSeats: 0,
      totalSeats: 0,
    });

    setActiveTab("booking");
  };

  const handleSeatSelection = (seatId) => {
    const seat = seats.find((s) => s.seatId === seatId);
    if (!seat || !seat.isAvailable) return;

    if (seat.pairGroupId) {
      const pairSeats = seats.filter((s) => s.pairGroupId === seat.pairGroupId);
      if (pairSeats.length !== 2) return;

      const [seat1, seat2] = pairSeats;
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

      const sameRowSeats = seats
        .filter((s) => s.seatRow === seat.seatRow)
        .sort((a, b) => a.seatColumn - b.seatColumn);
      const seatStatus = {};
      sameRowSeats.forEach((s) => {
        seatStatus[s.seatColumn] = !s.isAvailable
          ? "BOOKED"
          : newSelected.includes(s.seatId)
          ? "SELECTED"
          : "AVAILABLE";
      });

      for (let i = 1; i < sameRowSeats.length - 1; i++) {
        const left = sameRowSeats[i - 1];
        const mid = sameRowSeats[i];
        const right = sameRowSeats[i + 1];

        if (left.pairGroupId || mid.pairGroupId || right.pairGroupId) continue;

        if (
          seatStatus[mid.seatColumn] === "AVAILABLE" &&
          (seatStatus[left.seatColumn] === "BOOKED" ||
            seatStatus[left.seatColumn] === "SELECTED") &&
          (seatStatus[right.seatColumn] === "BOOKED" ||
            seatStatus[right.seatColumn] === "SELECTED")
        ) {
          alert(
            `Không được để trống ghế giữa (hàng ${mid.seatRow}, cột ${mid.seatColumn})`
          );
          return;
        }
      }

      setSelectedSeats(newSelected);
      return;
    }

    const isSelected = selectedSeats.includes(seatId);
    const newSelected = isSelected
      ? selectedSeats.filter((id) => id !== seatId)
      : [...selectedSeats, seatId];

    const sameRowSeats = seats
      .filter((s) => s.seatRow === seat.seatRow)
      .sort((a, b) => a.seatColumn - b.seatColumn);
    const seatStatus = {};
    sameRowSeats.forEach((s) => {
      seatStatus[s.seatColumn] = !s.isAvailable
        ? "BOOKED"
        : newSelected.includes(s.seatId)
        ? "SELECTED"
        : "AVAILABLE";
    });

    for (let i = 1; i < sameRowSeats.length - 1; i++) {
      const left = sameRowSeats[i - 1];
      const mid = sameRowSeats[i];
      const right = sameRowSeats[i + 1];

      if (left.pairGroupId || mid.pairGroupId || right.pairGroupId) continue;

      if (
        seatStatus[mid.seatColumn] === "AVAILABLE" &&
        (seatStatus[left.seatColumn] === "BOOKED" ||
          seatStatus[left.seatColumn] === "SELECTED") &&
        (seatStatus[right.seatColumn] === "BOOKED" ||
          seatStatus[right.seatColumn] === "SELECTED")
      ) {
        alert(
          `Không được để trống ghế giữa (hàng ${mid.seatRow}, cột ${mid.seatColumn})`
        );
        return;
      }
    }

    setSelectedSeats(newSelected);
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

  const calculateBaseTotal = () => {
    const countedPairs = new Set();
    let seatTotal = 0;

    selectedSeats.forEach((seatId) => {
      const seat = seats.find((s) => s.seatId === seatId);
      if (!seat) return;

      if (seat.pairGroupId) {
        if (countedPairs.has(seat.pairGroupId)) return;
        countedPairs.add(seat.pairGroupId);
        seatTotal += seat.price || 0;
      } else {
        seatTotal += seat.price || 0;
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
    return Math.max(0, calculateBaseTotal() - discountAmount);
  };

  const normalizePhoneNumber = (phone) => {
    let normalized = phone.replace(/[^0-9]/g, "");
    if (normalized.startsWith("84")) {
      normalized = "0" + normalized.slice(2);
    } else if (normalized.startsWith("+84")) {
      normalized = "0" + normalized.slice(3);
    }
    return normalized.slice(0, 10);
  };

  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone);
  };

  const fetchMembershipAndDiscounts = async () => {
    if (!phoneNumber.trim()) {
      setMembershipInfo(null);
      setAllDiscounts([]);
      setAppliedRedeemedId(null);
      setDiscountAmount(0);
      setError("Vui lòng nhập số điện thoại!");
      return;
    }

    const normalizedPhone = normalizePhoneNumber(phoneNumber);
    if (!validatePhoneNumber(normalizedPhone)) {
      setMembershipInfo(null);
      setAllDiscounts([]);
      setAppliedRedeemedId(null);
      setDiscountAmount(0);
      setError(
        "Số điện thoại không hợp lệ! Vui lòng nhập 10 chữ số (ví dụ: 0901234567)."
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        throw new Error("Vui lòng đăng nhập để tiếp tục!");
      }

      // Gọi API để tìm thành viên theo số điện thoại
      const membershipResponse = await axios.get(
        `${API_BASE_URL}/api/memberships/phone/${normalizedPhone}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      if (membershipResponse.data) {
        setMembershipInfo(membershipResponse.data);
        setPhoneNumber(normalizedPhone);

        // Gọi API để lấy danh sách mã giảm giá
        const discountResponse = await axios.get(
          `${API_BASE_URL}/api/discounts/redeemed`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { accountId: membershipResponse.data.accountId },
            withCredentials: true,
          }
        );

        const validDiscounts = discountResponse.data.filter(
          (d) => !d.isUsed && d.discountPercentage > 0
        );
        setAllDiscounts(validDiscounts);

        if (validDiscounts.length === 0) {
          setError("Không tìm thấy mã giảm giá khả dụng cho thành viên này.");
        }
      } else {
        setMembershipInfo(null);
        setAllDiscounts([]);
        setAppliedRedeemedId(null);
        setDiscountAmount(0);
        setError("Không tìm thấy thành viên với số điện thoại này.");
      }
    } catch (err) {
      console.error("Lỗi khi kiểm tra thông tin thành viên:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Lỗi khi kiểm tra thông tin thành viên. Vui lòng thử lại.";
      setError(errorMessage);
      setMembershipInfo(null);
      setAllDiscounts([]);
      setAppliedRedeemedId(null);
      setDiscountAmount(0);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyDiscount = (redeemedId, percentage, isUsed) => {
    if (!membershipInfo) {
      alert(
        "Vui lòng kiểm tra thông tin thành viên trước khi áp dụng mã giảm giá!"
      );
      return;
    }
    if (isUsed) {
      alert("Mã giảm giá này đã được sử dụng!");
      return;
    }
    const baseTotal = calculateBaseTotal();
    const discountValue = Math.min(
      Math.round((baseTotal * percentage) / 100),
      baseTotal
    );
    setAppliedRedeemedId(redeemedId);
    setDiscountAmount(discountValue);
  };

  // const calculateBaseTotal = () => {
  //     const seatTotal = selectedSeats.reduce((total, seatId) => {
  //         const seat = seats.find((s) => s.seatId === seatId);
  //         return total + (seat ? seatPrices[seat.typeName] || 0 : 0);
  //     }, 0);
  //
  //     const comboTotal = Object.entries(concessions).reduce((total, [itemId, quantity]) => {
  //         const item = concessionItems.find((item) => item.id === itemId);
  //         return total + (item ? item.price * quantity : 0);
  //     }, 0);
  //
  //     return seatTotal + comboTotal;
  // };

  const handleCompleteBooking = async () => {
    if (selectedSeats.length === 0 || !currentBooking?.showtimeId) {
      alert(t("staff.selectSeatsAndShowtime"));
      return;
    }

    const normalizedPhone = phoneNumber.trim()
      ? normalizePhoneNumber(phoneNumber)
      : "";
    let accountId = null;

    if (normalizedPhone && !validatePhoneNumber(normalizedPhone)) {
      alert(t("staff.invalidPhone"));
      return;
    }

    const userToken = localStorage.getItem("userToken");
    if (!userToken) {
      alert(t("staff.pleaseLogin"));
      window.location.href = "/login";
      return;
    }

    if (normalizedPhone && membershipInfo) {
      accountId = membershipInfo.accountId;
    } else {
      accountId = Number(localStorage.getItem("accountId"));
      if (!accountId || isNaN(accountId) || accountId <= 0) {
        alert(t("staff.invalidStaffAccount"));
        return;
      }
    }

    setIsProcessingPayment(true);
    try {
      const ticketIds = [];
      const seatTotal = selectedSeats.reduce((total, seatId) => {
        const seat = seats.find((s) => s.seatId === seatId);
        if (!seat || !seat.price) {
          throw new Error(
            `Ghế không hợp lệ: seatId ${seatId}, typeName ${seat.typeName}`
          );
        }
        return total + (seat.price || 0);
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

      const appliedDiscount =
        membershipInfo &&
        allDiscounts.find((d) => d.redeemedId === appliedRedeemedId);
      const redeemedId = appliedDiscount ? appliedRedeemedId : null;
      const discountId = appliedDiscount ? appliedDiscount.discountId : null;

      if (appliedRedeemedId && !appliedDiscount) {
        throw new Error(
          "Mã giảm giá không hợp lệ: redeemedId=" + appliedRedeemedId
        );
      }

      const maxDiscount = seatTotal + comboTotal;
      const validDiscountAmount = Math.min(discountAmount, maxDiscount);

      for (const seatId of selectedSeats) {
        const seat = seats.find((s) => s.seatId === seatId);
        if (!seat || !seatPrices[seat.typeName]) {
          throw new Error(
            `Ghế không tồn tại hoặc không hợp lệ: seatId ${seatId}, typeName ${seat.typeName}`
          );
        }
        const seatPrice = seatPrices[seat.typeName] || 0;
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
        const discountPerSeat = membershipInfo
          ? validDiscountAmount / selectedSeats.length || 0
          : 0;
        const ticketPrice = Number(
          (seatPrice + comboPerSeat - discountPerSeat).toFixed(2)
        );

        if (isNaN(ticketPrice) || ticketPrice <= 0) {
          throw new Error(
            `Giá vé không hợp lệ cho seatId ${seatId}: ${ticketPrice}`
          );
        }

        const ticketCode = `TICKET-${Date.now()}-${seatId}`.slice(0, 36);
        const ticketData = {
          accountId,
          showtimeId: currentBooking.showtimeId,
          seatId,
          comboId,
          basePrice: ticketPrice,
          ticketCode,
          discountId: membershipInfo ? discountId : null,
          redeemedId: membershipInfo ? redeemedId : null,
        };

        const ticketResponse = await axios.post(
          `${API_BASE_URL}/api/v1/tickets`,
          ticketData,
          {
            headers: { Authorization: `Bearer ${userToken}` },
            withCredentials: true,
          }
        );
        ticketIds.push(ticketResponse.data.ticketId);

        if (membershipInfo && discountId && redeemedId) {
          await axios.post(
            `${API_BASE_URL}/api/v1/ticket-discounts`,
            {
              ticketId: ticketResponse.data.ticketId,
              discountId,
              discountAmount: discountPerSeat,
            },
            {
              headers: { Authorization: `Bearer ${userToken}` },
              withCredentials: true,
            }
          );
        }
      }

      const currentTimeString = String(Date.now());
      const orderCode = currentTimeString.slice(-6);

      const paymentRequest = {
        orderCode,
        amount: Math.round(seatTotal + comboTotal - validDiscountAmount),
        description: `Thanh toán vé ${currentBooking.movie.title}`.slice(0, 25),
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
        accountId,
        redeemedId: membershipInfo ? redeemedId : null,
      };

      const paymentResponse = await axios.post(
        `${API_BASE_URL}/api/v1/payments/initiate`,
        paymentRequest,
        {
          headers: { Authorization: `Bearer ${userToken}` },
          withCredentials: true,
        }
      );

      const { code, data, desc } = paymentResponse.data;
      if (code === "00" && data?.checkoutUrl) {
        const updatePromises = ticketIds.map((ticketId) =>
          axios.put(
            `${API_BASE_URL}/api/v1/tickets/${ticketId}/transaction`,
            { orderCode },
            {
              headers: { Authorization: `Bearer ${userToken}` },
              withCredentials: true,
            }
          )
        );
        await Promise.all(updatePromises);

        if (membershipInfo) {
          const loyaltyPointsEarned = Math.floor(
            (seatTotal + comboTotal) / 1000
          );
          if (
            !membershipInfo.membershipId ||
            isNaN(loyaltyPointsEarned) ||
            loyaltyPointsEarned < 0
          ) {
            throw new Error(
              "Thông tin thành viên hoặc điểm tích lũy không hợp lệ!"
            );
          }
          await axios.patch(
            `${API_BASE_URL}/api/memberships/${membershipInfo.membershipId}/points`,
            { points: loyaltyPointsEarned }
          );

          if (redeemedId) {
            await axios.put(
              `${API_BASE_URL}/api/v1/member-discounts/${redeemedId}/use`,
              { isUsed: true },
              {
                headers: { Authorization: `Bearer ${userToken}` },
                withCredentials: true,
              }
            );
            setAllDiscounts(
              allDiscounts.filter(
                (discount) => discount.redeemedId !== redeemedId
              )
            );
            setAppliedRedeemedId(null);
            setDiscountAmount(0);
          }
        }

        window.location.href = data.checkoutUrl;
      } else {
        throw new Error(desc || "Không thể tạo yêu cầu thanh toán");
      }
    } catch (err) {
      console.error("Lỗi khi tạo thanh toán:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Lỗi khi tạo thanh toán. Vui lòng thử lại.";
      alert(errorMessage);
      setIsProcessingPayment(false);
    }
  };

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("userToken");
      const response = await axios.get(
        `${API_BASE_URL}/api/ticket-confirmations`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      const ticketsData = response.data.map((ticket) => {
        const status = ticket.status ? ticket.status.toLowerCase() : "pending"; // Chuẩn hóa status
        console.log("Ticket from API:", { ticketId: ticket.ticketId, status }); // Debug status
        return {
          id: ticket.ticketId,
          ticketCode: ticket.ticketCode || `TICKET-${ticket.ticketId}`,
          customer: ticket.fullname || ticket.fullName || "Khách hàng",
          phone: ticket.phoneNumber || "-",
          movie: ticket.movieTitle || "-",
          transactionId: ticket.transactionId || `TRANS-${ticket.ticketId}`,
          showtime: ticket.showDateTime
            ? new Date(ticket.showDateTime).toLocaleString("vi-VN")
            : new Date(ticket.createdAt).toLocaleString("vi-VN"),
          room: ticket.auditoriumName || "-",
          seats: ticket.seatCode ? [ticket.seatCode] : ["-"],
          total: ticket.totalPrice || 0,
          status,
          time: new Date(ticket.createdAt).toLocaleString("vi-VN"),
        };
      });
      setRecentBookings(ticketsData);
      setError(null);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách vé:", err);
      setError("Không thể tải danh sách vé. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleConfirmTicket = async (id) => {
    try {
      const token = localStorage.getItem("userToken");
      await axios.put(
        `${API_BASE_URL}/api/ticket-confirmations/${id}/confirm`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      setRecentBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "confirmed" } : b))
      );
      alert(t("staff.confirmTicketSuccess"));
    } catch (err) {
      console.error("Lỗi khi xác nhận vé:", err);
      alert(
        err.response?.data?.error || t("staff.confirmTicketError")
      );
    }
  };

  const handleViewTicketDetail = (id) => {
    alert(`${t("staff.viewTicketDetail")}: ${id}`);
    // Logic để hiển thị chi tiết vé có thể được thêm vào đây (ví dụ: mở modal hoặc chuyển hướng)
  };

  const handleTicketSearch = () => {
    if (!searchTicket.trim()) {
      fetchTickets();
      return;
    }
    const filtered = recentBookings.find((ticket) => {
      if (!ticket.transactionId) {
        console.warn(`Vé có ID ${ticket.id} không có transactionId`);
        return false;
      }
      return (
        ticket.transactionId.toLowerCase() === searchTicket.trim().toLowerCase()
      );
    });
    if (filtered) {
      console.log("Found ticket:", filtered); // Debug vé tìm thấy
      openDetailModal(filtered, true); // Đảm bảo isFromSearch = true
    } else {
      alert(t("staff.ticketNotFound"));
      fetchTickets();
    }
  };

  const handleAddCombo = () => {
    setShowComboForm(true);
    setEditingCombo(null);
    const session = JSON.parse(localStorage.getItem("userSession"));
    setNewCombo({
      name: "",
      price: "",
      description: "",
      status: "Active",
      image: "",
      branchId: session?.branchId || null,
    });
  };

  const handleEditCombo = (combo) => {
    setShowComboForm(true);
    setEditingCombo(combo);
    setNewCombo({
      id: combo.id,
      name: combo.name,
      price: combo.price.toString(),
      description: combo.description,
      status: combo.status,
      image: combo.image,
      branchId: combo.branchId,
    });
  };

  const handleComboImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert(t("staff.invalidImageFile"));
      return;
    }

    const MAX_SIZE_MB = 5;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(t("staff.imageTooLarge", { size: MAX_SIZE_MB }));
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");
    formData.append("folder", "CIMS_combos");

    try {
      setUploadingImage(true);
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dzaja457b/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (data.secure_url) {
        setNewCombo((prev) => ({
          ...prev,
          image: data.secure_url,
        }));
      } else {
        throw new Error("Không nhận được URL hình ảnh.");
      }
    } catch (err) {
      alert(t("staff.imageUploadError") + ": " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitCombo = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("userToken");
    const price = parseFloat(newCombo.price);
    const branchId = parseInt(newCombo.branchId);

    if (!newCombo.name || isNaN(price) || price <= 0 || !branchId) {
      alert(t("staff.fillValidInfo"));
      return;
    }

    const payload = {
      name: newCombo.name,
      price: price,
      description: newCombo.description || "",
      status: newCombo.status,
      image: newCombo.image || "/placeholder.svg?height=100&width=100",
      branchId: branchId,
    };

    try {
      if (editingCombo) {
        const response = await axios.put(
          `${API_BASE_URL}/api/v1/combos/${editingCombo.id}`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        setConcessionItems(
          concessionItems.map((item) =>
            item.id === editingCombo.id
              ? {
                  ...response.data,
                  id: response.data.comboId.toString(),
                  image:
                    response.data.image ||
                    "/placeholder.svg?height=100&width=100",
                  branchId: response.data.branchId,
                }
              : item
          )
        );
        alert(t("staff.comboUpdated"));
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/api/v1/combos`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        setConcessionItems([
          ...concessionItems,
          {
            ...response.data,
            id: response.data.comboId.toString(),
            image:
              response.data.image || "/placeholder.svg?height=100&width=100",
            branchId: response.data.branchId,
          },
        ]);
        alert(t("staff.comboAdded"));
      }
      setShowComboForm(false);
      setNewCombo({
        name: "",
        price: "",
        description: "",
        status: "Active",
        image: "",
        branchId:
          JSON.parse(localStorage.getItem("userSession"))?.branchId || null,
      });
    } catch (err) {
      console.error("Lỗi khi lưu combo:", err);
      alert(
        err.response?.data?.error || t("staff.comboSaveError")
      );
    }
  };

  const getSeatRows = () => {
    const rows = {};
    const usedPairGroups = new Set();

    seats.forEach((seat) => {
      const row = seat.seatRow;
      if (!rows[row]) rows[row] = [];

      if (seat.pairGroupId) {
        if (usedPairGroups.has(seat.pairGroupId)) return;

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
            price: seatPrices["Ghế Đôi"],
          };
          rows[row].push(coupleSeat);
          usedPairGroups.add(seat.pairGroupId);
        } else {
          rows[row].push(seat);
        }
      } else {
        rows[row].push(seat);
      }
    });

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

  const renderSeat = (seat) => {
    if (!seat || !seat.typeName) return null;

    const seatTypeClass = seatTypeClassMap[seat.typeName] || "regular";
    const isOccupied = !seat.isAvailable;
    const isCouple = seat.seatId.toString().includes("-");
    const isSelected = isCouple
      ? selectedSeats.includes(parseInt(seat.seatId.split("-")[0])) &&
        selectedSeats.includes(parseInt(seat.seatId.split("-")[1]))
      : selectedSeats.includes(seat.seatId);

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
      ? parseInt(seat.seatId.split("-")[0])
      : seat.seatId;

    return (
      <button
        key={seat.seatId}
        className={seatClass}
        onClick={() => handleSeatSelection(realSeatId)}
        disabled={isOccupied}
        title={`${seat.seatRow}${seatNumberDisplay} - ${
          seat.typeName
        } (${seat.price.toLocaleString()}đ)`}
      >
        <span className="seat-number">{seatNumberDisplay}</span>
      </button>
    );
  };

  const renderOverview = () => (
    <div>
      <div className="section-header">
        <h2 className="section-title">{t("staff.overview")}</h2>
      </div>
      <div className="card">
        <div className="staff-card-header">
          <h3 className="card-title">{t("staff.quickSearch")}</h3>
        </div>
        <div className="staff-card-content">
          <div className="search-container">
            <input
              type="text"
              placeholder={t("staff.searchPlaceholder")}
              value={searchTicket}
              onChange={(e) => setSearchTicket(e.target.value)}
              className="search-input-field"
            />
            <button onClick={handleTicketSearch} className="add-button">
              <Search />
            </button>
            <button
              onClick={() => setShowQrScanner(!showQrScanner)}
              className="add-button"
            >
              <QrCode />
            </button>
          </div>
          {showQrScanner && (
            <div
              className="form-overlay"
              onClick={() => setShowQrScanner(false)}
            >
              <div
                className="form-container"
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: "420px" }}
              >
                <div className="form-header">
                  <h3 className="form-title">{t("staff.qrScanner")}</h3>
                  <button
                    className="close-button"
                    onClick={() => setShowQrScanner(false)}
                  >
                    ×
                  </button>
                </div>
                <div
                  className="qr-scanner-container"
                  style={{ padding: "1rem" }}
                >
                  <div
                    id="qr-reader"
                    style={{
                      width: "100%",
                      maxWidth: "400px",
                      margin: "0 auto",
                    }}
                  ></div>
                  {qrError && <p style={{ color: "red" }}>{qrError}</p>}
                  <button
                    onClick={() => setShowQrScanner(false)}
                    className="cancel-button"
                    style={{ marginTop: "1rem" }}
                  >
                    {t("staff.closeQRScanner")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="stats-grid">
        <div className="card">
          <div className="staff-card-content">
            <div className="stat-item">
              <p className="stat-label">{t("staff.ticketsSold")}</p>
              <p className="stat-value">{todayStats.ticketsSold}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="staff-card-content">
            <div className="stat-item">
              <p className="stat-label">{t("staff.revenue")}</p>
              <p className="stat-value">
                {(todayStats.revenue / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="staff-card-content">
            <div className="stat-item">
              <p className="stat-label">{t("staff.customersServed")}</p>
              <p className="stat-value">{todayStats.customersServed}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="staff-card-content">
            <div className="stat-item">
              <p className="stat-label">{t("staff.averageRating")}</p>
              <p className="stat-value">{todayStats.averageRating}/5</p>
            </div>
          </div>
        </div>
      </div>

      <div className="content-grid">
        <div className="card">
          <div className="staff-card-header">
            <h3 className="card-title">{t("staff.todayMovies")}</h3>
          </div>
          <div className="staff-card-content">
            <div className="movie-list">
              {loading ? (
                <p>{t("staff.loadingMovies")}</p>
              ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
              ) : movies.length > 0 ? (
                movies.map((movie) => (
                  <div key={movie.id} className="movie-item">
                    <div className="movie-info">
                      <h4 className="movie-title">{movie.title}</h4>
                      <div className="movie-details">
                        <span>{movie.room || t("staff.noShowtimeSelected")}</span>
                        <span>{movie.duration}</span>
                        <span>{movie.price.toLocaleString()}đ</span>
                      </div>
                      <span className="age-badge">{movie.ageRating}</span>
                    </div>
                    <div className="movie-stats">
                      <p>
                        {t("staff.nextShowtime")}:{" "}
                        <strong>{movie.nextShowtime || t("staff.noShowtimeSelected")}</strong>
                      </p>
                      <p>
                        {t("staff.availableSeats")}:{" "}
                        <strong>
                          {movie.availableSeats}/{movie.totalSeats}
                        </strong>
                      </p>
                    </div>
                    <div className="movie-actions">
                      <button
                        onClick={() => handleStartBooking(movie)}
                        className="add-button"
                      >
                        {t("staff.sellTicket")}
                      </button>
                      <button className="add-button">{t("staff.watchTrailer")}</button>
                    </div>
                  </div>
                ))
              ) : (
                <p>{t("staff.noMoviesShowing")}</p>
              )}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="staff-card-header">
            <h3 className="card-title">{t("staff.recentBookings")}</h3>
          </div>
          <div className="staff-card-content">
            <div className="booking-list">
              {recentBookings.slice(0, 4).map((booking) => (
                <div key={booking.id} className="booking-item">
                  <div className="booking-info">
                    <h4 className="booking-id">#{booking.id}</h4>
                    <p className="booking-customer">{booking.customer}</p>
                    <p className="booking-movie">{booking.movie}</p>
                  </div>
                  <span
                    className={`status-badge ${
                      booking.status === "confirmed" ? "confirmed" : "pending"
                    }`}
                  >
                    {booking.status === "confirmed"
                      ? t("staff.confirmed")
                      : t("staff.pending")}
                  </span>
                  <div className="booking-details">
                    <p>
                      {t("staff.seats")}:{" "}
                      <span className="seats">{booking.seats.join(", ")}</span>
                    </p>
                    <p>
                      {t("staff.totalAmount")}:{" "}
                      <strong>{booking.total.toLocaleString()}đ</strong>
                    </p>
                  </div>
                  <div className="booking-time">{booking.time}</div>
                  <div className="booking-actions">
                    {booking.status === "pending" && (
                      <button
                        onClick={() => handleConfirmTicket(booking.id)}
                        className="add-button"
                      >
                        <Check />
                      </button>
                    )}
                    <button
                      onClick={() => handleViewTicketDetail(booking.id)}
                      className="add-button"
                    >
                      <Eye />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <TicketDetailModal
        visible={showDetailModal}
        onClose={closeDetailModal}
        ticket={selectedTicket}
        onConfirm={handleConfirmTicket}
        showConfirmButton={isFromSearch}
      />
    </div>
  );

  const renderBooking = () => {
    const validDates = dateOptions.filter(
      (option) => new Date(option.value) >= new Date().setHours(0, 0, 0, 0)
    );
    const seatRows = getSeatRows();
    const seatTypes = [...new Set(seats.map((seat) => seat.typeName))];

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("staff.booking")}</h2>
        </div>
        {currentBooking ? (
          <>
            <div className="booking-card">
              <div className="booking-card-content">
                <h2 className="booking-movie-title">
                  {currentBooking.movie.title}
                </h2>
                <div className="booking-movie-info">
                  <div className="info-item">
                    <MapPin /> {currentBooking.movie.room}
                  </div>
                  <div className="info-item">
                    <Clock /> {currentBooking.movie.nextShowtime}
                  </div>
                  <div className="info-item">
                    <DollarSign /> {currentBooking.movie.price.toLocaleString()}
                    đ/vé
                  </div>
                  <div className="info-item">
                    <Film /> {currentBooking.movie.duration}
                  </div>
                </div>
              </div>
            </div>

            <div className="booking-card">
              <div className="booking-card-header">
                <h2 className="booking-section-title">{t("staff.chooseDate")}</h2>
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
                        onClick={() => {
                          setSelectedDate(option.value);
                          fetchShowtimesAndSeats(
                            currentBooking.movie.id,
                            JSON.parse(localStorage.getItem("userSession"))
                              .branchId,
                            option.value
                          );
                        }}
                      >
                        {option.label}
                      </button>
                    ))
                  ) : (
                    <p>{t("staff.noValidDates")}</p>
                  )}
                </div>
              </div>
            </div>

            {selectedDate && (
              <div className="booking-card">
                <div className="booking-card-header">
                  <h2 className="booking-section-title">{t("staff.chooseShowtime")}</h2>
                </div>
                <div className="booking-card-content">
                  <div className="booking-showtime-grid">
                    {loading ? (
                      <p>{t("staff.loading")}</p>
                    ) : error ? (
                      <p style={{ color: "red" }}>{error}</p>
                    ) : showtimes.length > 0 ? (
                      showtimes.map((showtime) => (
                        <button
                          key={showtime.showtimeId}
                          onClick={() => handleShowtimeSelection(showtime)}
                          className={`booking-showtime-btn ${
                            selectedShowtime?.showtimeId === showtime.showtimeId
                              ? "active"
                              : ""
                          }`}
                        >
                          <span className="booking-time-value">
                            {showtime.time}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p>{t("staff.noShowtimes")}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {selectedShowtime && (
              <div className="booking-card">
                <div className="booking-card-header">
                  <h2 className="booking-section-title">{t("staff.chooseSeats")}</h2>
                </div>
                <div className="booking-card-content">
                  <div className="screen-container">
                    <div className="screen-bar"></div>
                    <p className="screen-label">{t("staff.screen")}</p>
                  </div>
                  <div className="seat-layout">
                    {loading ? (
                      <p>{t("staff.loadingSeats")}</p>
                    ) : error ? (
                      <p style={{ color: "red" }}>{error}</p>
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
                      <p>{t("staff.noSeats")}</p>
                    )}
                  </div>
                  <div className="seat-legend">
                    {seatTypes.map((type) => (
                      <div key={type} className="legend-item">
                        <div
                          className={`legend-color ${
                            seatTypeClassMap[type] || "regular"
                          }`}
                        ></div>
                        <span className="legend-text">
                          {type} ({seatPrices[type]?.toLocaleString() || 0}đ)
                        </span>
                      </div>
                    ))}
                    <div className="legend-item">
                      <div className="legend-color occupied"></div>
                      <span className="legend-text">{t("staff.booked")}</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color selected"></div>
                      <span className="legend-text">{t("staff.selecting")}</span>
                    </div>
                  </div>
                  {selectedSeats.length > 0 && (
                    <div className="booking-card-content">
                      <h3 className="booking-section-title">{t("staff.selectedSeats")}</h3>
                      <div className="badge-container">
                        {(() => {
                          const displayedPairs = new Set();
                          return selectedSeats
                            .filter((seatId) => {
                              const seat = seats.find(
                                (s) => s.seatId === seatId
                              );
                              if (!seat) return false;
                              if (seat.pairGroupId) {
                                if (displayedPairs.has(seat.pairGroupId))
                                  return false;
                                displayedPairs.add(seat.pairGroupId);
                                return true;
                              }
                              return true;
                            })
                            .map((seatId) => {
                              const seat = seats.find(
                                (s) => s.seatId === seatId
                              );
                              if (!seat) return null;

                              if (seat.pairGroupId) {
                                const pairSeats = seats.filter(
                                  (s) => s.pairGroupId === seat.pairGroupId
                                );
                                const seatNames = pairSeats
                                  .map(
                                    (s) =>
                                      `${s.seatRow}${s.seatNumber.slice(1)}`
                                  )
                                  .join("-");
                                return (
                                  <div
                                    key={seat.pairGroupId}
                                    className="booking-badge"
                                  >
                                    {seatNames} -{" "}
                                    {seatPrices["Ghế Đôi"].toLocaleString()}đ
                                  </div>
                                );
                              }
                              return (
                                <div key={seatId} className="booking-badge">
                                  {seat.seatRow}
                                  {seat.seatNumber.slice(1)} -{" "}
                                  {seat.price.toLocaleString()}đ
                                </div>
                              );
                            });
                        })()}
                      </div>
                      <div className="total-row">
                        <span className="total-label">{t("staff.seatTotal")}:</span>
                        <span className="total-value">
                          {selectedSeats
                            .reduce((sum, seatId) => {
                              const seat = seats.find(
                                (s) => s.seatId === seatId
                              );
                              return sum + (seat ? seat.price : 0);
                            }, 0)
                            .toLocaleString()}
                          đ
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="booking-card">
              <div className="booking-card-header">
                <h2 className="booking-section-title">{t("staff.concessionsAndCombos")}</h2>
              </div>
              <div className="booking-card-content">
                <div className="booking-concession-grid">
                  {comboLoading ? (
                    <p>{t("staff.loadingCombos")}</p>
                  ) : comboError ? (
                    <p style={{ color: "red" }}>{comboError}</p>
                  ) : concessionItems.length > 0 ? (
                    concessionItems
                      .filter((item) => item.status === "Active")
                      .map((item) => (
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
                    <p>{t("staff.noCombosAvailable")}</p>
                  )}
                </div>
              </div>
            </div>

            {Object.keys(concessions).length > 0 && (
              <div className="booking-card">
                <div className="booking-card-content">
                  <h3 className="booking-section-title">{t("staff.selectedConcessions")}</h3>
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
              </div>
            )}

            <div className="booking-card">
              <div className="booking-card-header">
                <h2 className="booking-section-title">{t("staff.memberInfo")}</h2>
              </div>
              <div className="booking-card-content">
                <div className="form-grid">
                  <div>
                    <label>{t("staff.phoneNumber")}</label>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) =>
                          setPhoneNumber(e.target.value.replace(/[^0-9]/g, ""))
                        }
                        className="input-field"
                        placeholder={t("staff.phonePlaceholder")}
                        maxLength={10}
                      />
                      <button
                        onClick={fetchMembershipAndDiscounts}
                        className="add-button"
                        disabled={loading}
                      >
                        {loading ? t("staff.checking") : t("staff.check")}
                      </button>
                    </div>
                    <p
                      style={{
                        color: "#666",
                        fontSize: "0.9em",
                        marginTop: "5px",
                      }}
                    >
                      {t("staff.phoneFormatNote")}
                    </p>
                  </div>
                </div>
                {loading && <p>{t("staff.checkingInfo")}</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}
                {membershipInfo && (
                  <div style={{ marginTop: "20px" }}>
                    <p>
                      <strong>{t("staff.fullName")}:</strong>{" "}
                      {membershipInfo.fullName || t("staff.noInfo")}
                    </p>
                    <p>
                      <strong>{t("staff.membershipLevel")}:</strong>{" "}
                      {membershipInfo.membershipLevel || t("staff.noInfo")}
                    </p>
                    <p>
                      <strong>{t("staff.loyaltyPoints")}:</strong>{" "}
                      {membershipInfo.loyaltyPoints || 0}
                    </p>
                  </div>
                )}
                <div className="discount-section" style={{ marginTop: "20px" }}>
                  <h4 className="booking-section-subtitle">
                    {t("staff.selectDiscount")}:
                  </h4>
                  <div className="discount-options">
                    <label style={{ display: "block", marginBottom: "0.5rem" }}>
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
                      {t("staff.noDiscount")}
                    </label>
                    {membershipInfo && allDiscounts.length > 0 ? (
                      allDiscounts.map((discount) => (
                        <label
                          key={discount.redeemedId}
                          style={{ display: "block", marginBottom: "0.5rem" }}
                        >
                          <input
                            type="radio"
                            name="discount"
                            value={discount.redeemedId}
                            checked={
                              String(appliedRedeemedId) ===
                              String(discount.redeemedId)
                            }
                            onChange={() =>
                              handleApplyDiscount(
                                discount.redeemedId,
                                discount.discountPercentage,
                                discount.isUsed
                              )
                            }
                            disabled={discount.isUsed}
                          />
                          {discount.discountCode} -{" "}
                          {discount.discountPercentage}%{" "}
                          {discount.isUsed && `(${t("staff.discountUsed")})`}
                        </label>
                      ))
                    ) : (
                      <p>
                        {t("staff.noDiscountAvailable")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="booking-card">
              <div className="booking-card-header">
                <h2 className="booking-section-title">{t("staff.payment")}</h2>
              </div>
              <div className="booking-card-content">
                <div className="total-section">
                  <div className="total-row">
                    <span className="total-label">{t("staff.finalTotal")}:</span>
                    <span className="total-value final">
                      {calculateTotal().toLocaleString()}đ
                    </span>
                  </div>
                </div>
                <div className="form-actions">
                  <button
                    onClick={handleCompleteBooking}
                    disabled={isProcessingPayment}
                    className={
                      isProcessingPayment
                        ? "submit-button disabled"
                        : "submit-button"
                    }
                  >
                    {isProcessingPayment ? t("staff.processing") : t("staff.completeBooking")}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentBooking(null);
                      setSelectedSeats([]);
                      setConcessions({});
                      setPhoneNumber("");
                      setMembershipInfo(null);
                      setAllDiscounts([]);
                      setAppliedRedeemedId(null);
                      setDiscountAmount(0);
                      setActiveTab("overview");
                    }}
                    className="cancel-button"
                  >
                    {t("staff.cancelOrder")}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="booking-card">
            <div className="booking-card-content">
              <div className="placeholder-content">
                <div className="placeholder-icon">
                  <Ticket />
                </div>
                <h3 className="placeholder-title">
                  {t("staff.selectMovie")}
                </h3>
                <p className="placeholder-text">
                  {t("staff.backToOverview")}
                </p>
                <button
                  onClick={() => setActiveTab("overview")}
                  className="add-button"
                >
                  {t("staff.chooseMovie")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderConcessions = () => (
    <div className="content">
      <div className="section-header">
        <h2 className="section-title">{t("staff.concessionManagement")}</h2>
        <div className="filter-container">
          <label>{t("staff.filterByStatus")}: </label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field"
            style={{ marginRight: "10px" }}
          >
            <option value="All">{t("staff.all")}</option>
            <option value="Active">{t("staff.active")}</option>
            <option value="Inactive">{t("staff.inactive")}</option>
          </select>
        </div>
        <button onClick={handleAddCombo} className="add-button">
          + {t("staff.addNewProduct")}
        </button>
      </div>
      {comboError && (
        <div className="error-message" style={{ color: "red" }}>
          {comboError}
        </div>
      )}
      {showComboForm && (
        <div className="form-container">
          <h3 className="form-title">
            {editingCombo ? t("staff.editCombo") : t("staff.addNewCombo")}
          </h3>
                      <form onSubmit={handleSubmitCombo} className="form-grid">
              <div>
                <label>{t("staff.comboName")}</label>
                <input
                  type="text"
                  placeholder={t("staff.comboNamePlaceholder")}
                  value={newCombo.name}
                  onChange={(e) =>
                    setNewCombo({ ...newCombo, name: e.target.value })
                  }
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label>{t("staff.price")}</label>
                <input
                  type="number"
                  placeholder={t("staff.pricePlaceholder")}
                  value={newCombo.price}
                  onChange={(e) =>
                    setNewCombo({ ...newCombo, price: e.target.value })
                  }
                  className="input-field"
                  required
                  min="0"
                />
              </div>
              <div>
                <label>{t("staff.description")}</label>
                <textarea
                  placeholder={t("staff.descriptionPlaceholder")}
                  value={newCombo.description}
                  onChange={(e) =>
                    setNewCombo({ ...newCombo, description: e.target.value })
                  }
                  className="input-field"
                  rows="4"
                />
              </div>
              <div>
                <label>{t("staff.comboStatus")}</label>
                <select
                  value={newCombo.status}
                  onChange={(e) =>
                    setNewCombo({ ...newCombo, status: e.target.value })
                  }
                  className="input-field"
                >
                  <option value="Active">{t("staff.active")}</option>
                  <option value="Inactive">{t("staff.inactive")}</option>
                </select>
              </div>
              <div>
                <label>{t("staff.comboImage")}</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleComboImageUpload}
                  className="input-field"
                />
                {uploadingImage && (
                  <p style={{ color: "blue" }}>{t("staff.uploadingImage")}</p>
                )}
                {newCombo.image && (
                  <div style={{ marginTop: "10px" }}>
                    <p style={{ color: "green" }}>{t("staff.imageUploaded")}</p>
                    <img
                      src={newCombo.image}
                      alt="Combo preview"
                      style={{
                        width: "100px",
                        height: "100px",
                        border: "1px solid #ccc",
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-button">
                  {editingCombo ? t("staff.update") : t("staff.add")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowComboForm(false)}
                  className="cancel-button"
                >
                  {t("staff.cancel")}
                </button>
              </div>
            </form>
          </div>
        )}
      <div className="concession-grid">
        {comboLoading ? (
          <p>{t("staff.loadingCombos")}</p>
        ) : comboError ? (
          <p style={{ color: "red" }}>{comboError}</p>
        ) : concessionItems.length > 0 ? (
          concessionItems
            .filter(
              (item) => filterStatus === "All" || item.status === filterStatus
            )
            .map((item) => (
              <div key={item.id} className="card">
                <div className="staff-card-header">
                  <h3 className="card-title">{item.name}</h3>
                  <span
                    className={`status-badge ${
                      item.status === "Active" ? "confirmed" : "pending"
                    }`}
                  >
                    {item.status === "Active"
                      ? t("staff.active")
                      : t("staff.inactive")}
                  </span>
                </div>
                <div className="staff-card-content">
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: "100px",
                      height: "100px",
                      marginBottom: "10px",
                    }}
                  />
                  <div className="concession-details">
                    <p>
                      {t("staff.comboPrice")}: <strong>{item.price.toLocaleString()}đ</strong>
                    </p>
                    <p>
                      {t("staff.comboDescription")}: <span>{item.description}</span>
                    </p>
                  </div>
                  <div className="concession-actions">
                    <button
                      onClick={() => handleEditCombo(item)}
                      className="add-button"
                    >
                      <Pencil /> {t("staff.edit")}
                    </button>
                  </div>
                </div>
              </div>
            ))
        ) : (
          <p>{t("staff.noCombos")}</p>
        )}
      </div>
    </div>
  );

  const renderTicketManagement = () => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = recentBookings.slice(
      indexOfFirstItem,
      indexOfLastItem
    );
    const totalPages = Math.ceil(recentBookings.length / itemsPerPage);

    const handlePageChange = (pageNumber) => {
      if (pageNumber >= 1 && pageNumber <= totalPages) {
        setCurrentPage(pageNumber);
      }
    };

    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t("staff.ticketManagement")}</h2>
          <div className="search-container">
            <input
              type="text"
              placeholder={t("staff.searchTicketCode")}
              value={searchTicket}
              onChange={(e) => setSearchTicket(e.target.value)}
              className="input-field"
            />
            <button onClick={handleTicketSearch} className="add-button">
              <Search />
            </button>
            <button
              onClick={() => setShowQrScanner(!showQrScanner)}
              className="add-button"
            >
              <QrCode />
            </button>
          </div>
          {showQrScanner && (
            <div
              className="form-overlay"
              onClick={() => setShowQrScanner(false)}
            >
              <div
                className="form-container"
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: "420px" }} // Tùy chỉnh kích thước
              >
                <div className="form-header">
                  <h3 className="form-title">Quét mã QR</h3>
                  <button
                    className="close-button"
                    onClick={() => setShowQrScanner(false)}
                  >
                    ×
                  </button>
                </div>
                <div
                  className="qr-scanner-container"
                  style={{ padding: "1rem" }}
                >
                  <div
                    id="qr-reader"
                    style={{
                      width: "100%",
                      maxWidth: "400px",
                      margin: "0 auto",
                    }}
                  ></div>
                  {qrError && <p style={{ color: "red" }}>{qrError}</p>}
                  <button
                    onClick={() => setShowQrScanner(false)}
                    className="cancel-button"
                    style={{ marginTop: "1rem" }}
                  >
                    Đóng quét QR
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading && <p>{t("staff.loadingTickets")}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className="card">
          <div className="staff-card-content">
            <div className="staff-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t("staff.ticketCode")}</th>
                    <th>{t("staff.customer")}</th>
                    <th>{t("staff.showtime")}</th>
                    <th>{t("staff.seats")}</th>
                    <th>{t("staff.totalAmount")}</th>
                    <th>{t("staff.status")}</th>
                    <th>{t("staff.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: "center" }}>
                        {t("staff.noTickets")}
                      </td>
                    </tr>
                  ) : (
                    currentItems
                      .slice()
                      .reverse()
                      .map((booking) => (
                        <tr key={booking.id}>
                          <td>
                            <div>
                              <p className="ticket-id">
                                {booking.transactionId}
                              </p>
                              <p className="ticket-time">{booking.time}</p>
                            </div>
                          </td>
                          <td>
                            <div>
                              <p className="ticket-customer">
                                {booking.customer}
                              </p>
                            </div>
                          </td>
                          <td className="ticket-showtime">
                            {booking.showtime}
                          </td>
                          <td>
                            <div className="seat-badges">
                              {booking.seats.map((seat) => (
                                <span key={seat} className="seat-badge">
                                  {seat}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="ticket-total">
                            {booking.total.toLocaleString()}đ
                          </td>
                          <td>
                            <span
                              className={`status-badge ${
                                booking.status === "confirmed"
                                  ? "confirmed"
                                  : "pending"
                              }`}
                            >
                              {mapStatusToCurrentLanguage(booking.status)}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                onClick={() => openDetailModal(booking, false)}
                                className="add-button"
                              >
                                {t("staff.viewDetails")}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="pagination-controls">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pagination-button"
                >
                  {t("staff.previous")}
                </button>
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index + 1}
                    onClick={() => handlePageChange(index + 1)}
                    className={
                      currentPage === index + 1
                        ? "pagination-button active"
                        : "pagination-button"
                    }
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="pagination-button"
                >
                  {t("staff.next")}
                </button>
              </div>
            )}
            <TicketDetailModal
              visible={showDetailModal}
              onClose={closeDetailModal}
              ticket={selectedTicket}
              onConfirm={handleConfirmTicket}
              showConfirmButton={isFromSearch}
            />
          </div>
        </div>
      </div>
    );
  };
  return (
    <div className="admin-container">
      <div className="tab-container">
        <button
          onClick={() => setActiveTab("overview")}
          className={activeTab === "overview" ? "tab active" : "tab"}
        >
          {t("staff.overview")}
        </button>
        <button
          onClick={() => setActiveTab("booking")}
          className={activeTab === "booking" ? "tab active" : "tab"}
        >
          {t("staff.booking")}
        </button>
        <button
          onClick={() => setActiveTab("tickets")}
          className={activeTab === "tickets" ? "tab active" : "tab"}
        >
          {t("staff.tickets")}
        </button>
        <button
          onClick={() => setActiveTab("concessions")}
          className={activeTab === "concessions" ? "tab active" : "tab"}
        >
          {t("staff.concessions")}
        </button>
      </div>

      <div className="content">
        {activeTab === "overview" && renderOverview()}
        {activeTab === "booking" && renderBooking()}
        {activeTab === "tickets" && renderTicketManagement()}
        {activeTab === "concessions" && renderConcessions()}
      </div>
    </div>
  );
};

export default StaffPage;
