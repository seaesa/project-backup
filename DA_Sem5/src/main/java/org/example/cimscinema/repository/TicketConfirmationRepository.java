package org.example.cimscinema.repository;

import org.example.cimscinema.dto.TicketConfirmationDTO;
import org.example.cimscinema.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface TicketConfirmationRepository extends JpaRepository<Ticket, Integer> {

    // Lấy tất cả vé với dữ liệu DTO
    @Query("""
    SELECT new org.example.cimscinema.dto.TicketConfirmationDTO(
        t.ticketId,
        t.accountId,
        a.fullName,
        a.phoneNumber,
        t.showtimeId,
        s.showDateTime,
        m.title,
        aud.name,
        t.seatId,
        seat.seatNumber,
        t.comboId,
        t.totalPrice,
        t.ticketCode,
        t.status,
        t.transactionId,
        t.createdAt
    )
    FROM Ticket t
    JOIN Account a ON t.accountId = a.accountId
    JOIN Showtimes s ON t.showtimeId = s.showtimeID
    JOIN ScreeningPeriod sp ON s.period = sp
    JOIN Movie m ON sp.movie = m
    JOIN Auditorium aud ON s.auditorium = aud
    JOIN Seat seat ON t.seatId = seat.seatId
""")
    List<TicketConfirmationDTO> findAllTickets();


    // Lấy vé theo ID trả về DTO
    @Query("""
    SELECT new org.example.cimscinema.dto.TicketConfirmationDTO(
        t.ticketId,
        t.accountId,
        a.fullName,
        a.phoneNumber,
        t.showtimeId,
        s.showDateTime,
        m.title,
        aud.name,
        t.seatId,
        seat.seatNumber,
        t.comboId,
        t.totalPrice,
        t.ticketCode,
        t.status,
        t.transactionId,
        t.createdAt
    )
    FROM Ticket t
    JOIN Account a ON t.accountId = a.accountId
    JOIN Showtimes s ON t.showtimeId = s.showtimeID
    JOIN ScreeningPeriod sp ON s.period = sp
    JOIN Movie m ON sp.movie = m
    JOIN Auditorium aud ON s.auditorium = aud
    JOIN Seat seat ON t.seatId = seat.seatId
""")
    Optional<TicketConfirmationDTO> findTicketById(Integer id);

    // Các phương thức khác nếu cần
    List<Ticket> findByStatus(String status);

    @Query("SELECT DISTINCT t.status FROM Ticket t")
    List<String> findDistinctStatuses();

    List<Ticket> findByAccountId(Long accountId);
}
