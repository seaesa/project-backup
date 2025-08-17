package org.example.cimscinema.repository;

import org.example.cimscinema.dto.SeatDTO;
import org.example.cimscinema.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface SeatRepository extends JpaRepository<Seat, Integer> {
    @Query("""
        SELECT new org.example.cimscinema.dto.SeatDTO(
            s.seatId,
            s.auditorium.auditoriumID,
            s.seatType.typeId,
            s.seatType.typeName,
            s.seatNumber,
            s.seatRow,
            s.seatColumn,
            s.pairGroupId,
            COALESCE((SELECT bs.isAvailable FROM BookedSeat bs WHERE bs.seatId = s.seatId AND bs.showtimeId = :showtimeId), true)
        )
        FROM Seat s
        WHERE s.auditorium.auditoriumID = (
            SELECT st.auditorium.auditoriumID FROM Showtimes st WHERE st.showtimeID = :showtimeId
        )
    """)
    List<SeatDTO> findSeatsByShowtimeId(@Param("showtimeId") Integer showtimeId);

    @Query("""
        SELECT new org.example.cimscinema.dto.SeatDTO(
            s.seatId,
            s.auditorium.auditoriumID,
            s.seatType.typeId,
            s.seatType.typeName,
            s.seatNumber,
            s.seatRow,
            s.seatColumn,
            s.pairGroupId,
            COALESCE((SELECT bs.isAvailable FROM BookedSeat bs WHERE bs.seatId = s.seatId AND bs.showtimeId = :showtimeId), true)
        )
        FROM Seat s
        WHERE s.auditorium.auditoriumID = :auditoriumId
    """)
    List<SeatDTO> findByAuditoriumId(@Param("auditoriumId") Integer auditoriumId, @Param("showtimeId") Integer showtimeId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Seat> findById(Integer seatId);
}