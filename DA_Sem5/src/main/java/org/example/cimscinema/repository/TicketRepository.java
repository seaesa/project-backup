package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface TicketRepository extends JpaRepository<Ticket, Integer> {
    List<Ticket> findByTransactionId(String transactionId);
    List<Ticket> findByStatusAndCreatedAtBefore(String status, LocalDateTime createdAt);
    List<Ticket> findByAccountId(Integer accountId);

    @Query("SELECT new map(t as ticket, m.title as movieTitle) " +
            "FROM Ticket t " +
            "JOIN Showtimes s ON t.showtimeId = s.showtimeID " +
            "JOIN ScreeningPeriod p ON s.period.periodID = p.periodID " +
            "JOIN Movie m ON p.movie.movieId = m.movieId " +
            "WHERE t.accountId = :accountId")
    List<Map<String, Object>> findTicketsWithMovieTitleByAccountId(Integer accountId);

    @Query("SELECT t.seat.seatId FROM Ticket t WHERE t.showtimeId = :showtimeId")
    List<Integer> findSeatIdsByShowtimeId(@Param("showtimeId") Integer showtimeId);
    @Query("SELECT t FROM Ticket t JOIN FETCH t.showtimes s JOIN FETCH s.period p JOIN FETCH p.movie WHERE t.accountId = :accountId AND t.status = :status")
    List<Ticket> findByAccountIdAndStatus(Long accountId, String status);

}