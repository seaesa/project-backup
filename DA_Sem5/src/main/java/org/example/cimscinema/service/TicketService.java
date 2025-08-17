package org.example.cimscinema.service;

import org.example.cimscinema.dto.TicketRequestDTO;
import org.example.cimscinema.entity.BookedSeat;
import org.example.cimscinema.entity.Seat;
import org.example.cimscinema.entity.Showtimes;
import org.example.cimscinema.entity.Ticket;
import org.example.cimscinema.repository.BookedSeatRepository;
import org.example.cimscinema.repository.SeatRepository;
import org.example.cimscinema.repository.ShowtimesRepository;
import org.example.cimscinema.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TicketService {

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private BookedSeatRepository bookedSeatRepository;

    @Autowired
    private ShowtimesRepository showtimesRepository;

    @Transactional
    public Ticket createTicket(TicketRequestDTO request) {
        try {
            System.out.println("Nhận yêu cầu tạo vé: " + request);

            if (request.getAccountId() == null || request.getAccountId() <= 0) {
                throw new IllegalArgumentException("accountId không hợp lệ: " + request.getAccountId());
            }
            if (request.getShowtimeId() == null || request.getShowtimeId() <= 0) {
                throw new IllegalArgumentException("showtimeId không hợp lệ: " + request.getShowtimeId());
            }
            if (request.getSeatId() == null || request.getSeatId() <= 0) {
                throw new IllegalArgumentException("seatId không hợp lệ: " + request.getSeatId());
            }
            if (request.getBasePrice() == null || request.getBasePrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("basePrice không hợp lệ: " + request.getBasePrice());
            }
            if (request.getTicketCode() == null || request.getTicketCode().isEmpty()) {
                throw new IllegalArgumentException("ticketCode không hợp lệ: " + request.getTicketCode());
            }

            Seat seat = seatRepository.findById(request.getSeatId())
                    .orElseThrow(() -> new IllegalArgumentException("Ghế không tồn tại với ID: " + request.getSeatId()));

            Showtimes showtime = showtimesRepository.findById(request.getShowtimeId())
                    .orElseThrow(() -> new IllegalArgumentException("Suất chiếu không tồn tại với ID: " + request.getShowtimeId()));
            Integer movieId = showtime.getPeriod().getMovie().getMovieId();

            BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(request.getSeatId(), request.getShowtimeId())
                    .orElse(new BookedSeat(null, request.getSeatId(), request.getShowtimeId(),
                            seat.getAuditorium(), movieId, true, LocalDateTime.now(), LocalDateTime.now()));

            if (!bookedSeat.getIsAvailable()) {
                throw new IllegalArgumentException("Ghế đã được đặt: " + request.getSeatId());
            }

            Ticket ticket = new Ticket();
            ticket.setAccountId(request.getAccountId());
            ticket.setShowtimeId(request.getShowtimeId());
            ticket.setSeatId(request.getSeatId());
            ticket.setComboId(request.getComboId());
            ticket.setTotalPrice(request.getBasePrice());
            ticket.setTicketCode(request.getTicketCode());
            ticket.setStatus("Pending");
            ticket.setCreatedAt(LocalDateTime.now());
            ticket.setRedeemedId(request.getRedeemedId());

            bookedSeat.setIsAvailable(false);
            bookedSeatRepository.save(bookedSeat);

            System.out.println("Lưu vé: " + ticket);

            return ticketRepository.save(ticket);
        } catch (Exception e) {
            System.err.println("Lỗi khi tạo vé: " + e.getMessage());
            throw e;
        }
    }

    @Transactional
    public void updateTransactionId(Integer ticketId, String orderCode) {
        try {
            // Log dữ liệu đầu vào
            System.out.println("Cập nhật transactionId cho ticketId: " + ticketId + ", orderCode: " + orderCode);

            // Tìm vé theo ID
            Ticket ticket = ticketRepository.findById(ticketId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy vé với ID: " + ticketId));

            // Kiểm tra orderCode
            if (orderCode == null || orderCode.isEmpty()) {
                throw new IllegalArgumentException("orderCode không hợp lệ: " + orderCode);
            }

            // Cập nhật transactionId
            ticket.setTransactionId(orderCode);
            ticketRepository.save(ticket);

            // Log sau khi cập nhật
            System.out.println("Cập nhật thành công transactionId cho vé: " + ticketId);
        } catch (Exception e) {
            System.err.println("Lỗi khi cập nhật transactionId: " + e.getMessage());
            throw e;
        }
    }

    @Transactional
    public void updateTicketStatus(String orderCode, String status) {
        try {
            System.out.println("Cập nhật trạng thái vé cho orderCode: " + orderCode + ", status: " + status);

            if (orderCode == null || orderCode.isEmpty()) {
                throw new IllegalArgumentException("orderCode không hợp lệ: " + orderCode);
            }

            if (!"Confirmed".equalsIgnoreCase(status) && !"Cancelled".equalsIgnoreCase(status)) {
                throw new IllegalArgumentException("Trạng thái không hợp lệ: " + status);
            }

            ticketRepository.findByTransactionId(orderCode)
                    .forEach(ticket -> {
                        ticket.setStatus(status);
                        if ("Cancelled".equalsIgnoreCase(status)) {
                            BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(ticket.getSeatId(), ticket.getShowtimeId())
                                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy BookedSeat với seatId: " + ticket.getSeatId()));
                            bookedSeat.setIsAvailable(true);
                            bookedSeatRepository.save(bookedSeat);
                            System.out.println("Hoàn trạng thái ghế thành khả dụng cho seatId: " + ticket.getSeatId());
                        }
                        ticketRepository.save(ticket);
                        System.out.println("Cập nhật trạng thái thành công cho vé: " + ticket.getTicketId());
                    });
        } catch (Exception e) {
            System.err.println("Lỗi khi cập nhật trạng thái vé: " + e.getMessage());
            throw e;
        }
    }

    @Transactional
    public void releaseExpiredSeats() {
        LocalDateTime expiryTime = LocalDateTime.now().minusMinutes(10);
        List<Ticket> expiredTickets = ticketRepository.findByStatusAndCreatedAtBefore("Pending", expiryTime);

        expiredTickets.forEach(ticket -> {
            BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(ticket.getSeatId(), ticket.getShowtimeId())
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy BookedSeat với seatId: " + ticket.getSeatId()));
            bookedSeat.setIsAvailable(true);
            bookedSeatRepository.save(bookedSeat);

            ticket.setStatus("Cancelled");
            ticketRepository.save(ticket);

            System.out.println("Hoàn ghế và hủy vé: ticketId=" + ticket.getTicketId() + ", seatId=" + ticket.getSeatId());
        });
    }

    @Transactional(readOnly = true)
    public Ticket getTicketById(Integer ticketId) {
        try {
            // Log dữ liệu đầu vào
            System.out.println("Tìm vé với ticketId: " + ticketId);

            // Tìm vé theo ID
            return ticketRepository.findById(ticketId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy vé với ID: " + ticketId));
        } catch (Exception e) {
            System.err.println("Lỗi khi tìm vé: " + e.getMessage());
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTicketsByAccountId(Integer accountId) {
        try {
            System.out.println("Tìm danh sách vé với accountId: " + accountId);

            if (accountId == null || accountId <= 0) {
                throw new IllegalArgumentException("accountId không hợp lệ: " + accountId);
            }

            List<Map<String, Object>> results = ticketRepository.findTicketsWithMovieTitleByAccountId(accountId);
            return results.stream()
                    .map(map -> {
                        Map<String, Object> resultMap = new java.util.HashMap<>();
                        Ticket ticket = (Ticket) map.get("ticket");
                        String movieTitle = (String) map.get("movieTitle");
                        resultMap.put("ticketId", ticket.getTicketId());
                        resultMap.put("accountId", ticket.getAccountId());
                        resultMap.put("fullName", ticket.getAccount().getFullName());
                        resultMap.put("phoneNumber", ticket.getAccount().getPhoneNumber());
                        resultMap.put("auditoriumName", ticket.getShowtimes().getAuditorium().getName());
                        resultMap.put("showDateTime", ticket.getShowtimes().getShowDateTime());
                        resultMap.put("showtimeId", ticket.getShowtimeId());
                        resultMap.put("totalPrice", ticket.getTotalPrice());
                        resultMap.put("seatId", ticket.getSeatId());
                        resultMap.put("seatNumber", ticket.getSeat().getSeatNumber());
                        resultMap.put("comboId", ticket.getComboId());
                        resultMap.put("ticketCode", ticket.getTicketCode());
                        resultMap.put("status", ticket.getStatus());
                        resultMap.put("transactionId", ticket.getTransactionId());
                        resultMap.put("createdAt", ticket.getCreatedAt());
                        resultMap.put("redeemedId", ticket.getRedeemedId());
                        resultMap.put("movieTitle", movieTitle != null ? movieTitle : "Không xác định");
                        return resultMap;
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("Lỗi khi lấy danh sách vé: " + e.getMessage());
            throw e;
        }
    }
}