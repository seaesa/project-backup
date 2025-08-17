package org.example.cimscinema.repository;

import org.example.cimscinema.entity.BookedSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface BookedSeatRepository extends JpaRepository<BookedSeat, Integer> {
    Optional<BookedSeat> findBySeatIdAndShowtimeId(Integer seatId, Integer showtimeId);

    @Query("SELECT bs FROM BookedSeat bs WHERE bs.showtimeId = :showtimeId AND bs.isAvailable = true")
    List<BookedSeat> findAvailableSeatsByShowtimeId(Integer showtimeId);
}