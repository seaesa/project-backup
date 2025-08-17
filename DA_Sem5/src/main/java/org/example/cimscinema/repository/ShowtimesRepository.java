package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Showtimes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ShowtimesRepository extends JpaRepository<Showtimes, Integer> {

    @Query("SELECT s FROM Showtimes s " +
            "JOIN FETCH s.period p " +
            "JOIN FETCH p.movie " +
            "JOIN FETCH p.branch " +
            "JOIN FETCH s.auditorium")
    List<Showtimes> findAllWithDetails();

    List<Showtimes> findByPeriod_Movie_MovieIdAndPeriod_Branch_BranchId(Integer movieId, Integer branchId);

    @Query("SELECT s FROM Showtimes s " +
            "JOIN FETCH s.period p " +
            "JOIN FETCH p.movie m " +
            "JOIN FETCH p.branch b " +
            "JOIN FETCH s.auditorium a " +
            "WHERE m.movieId = :movieId " +
            "AND b.branchId = :branchId " +
            "AND s.showDateTime >= CURRENT_TIMESTAMP")
    List<Showtimes> findUpcomingShowtimesByMovieAndBranch(Integer movieId, Integer branchId);

    @Query("SELECT s FROM Showtimes s " +
            "JOIN FETCH s.period p " +
            "JOIN FETCH p.movie " +
            "JOIN FETCH p.branch " +
            "JOIN FETCH s.auditorium " +
            "WHERE s.showDateTime >= CURRENT_TIMESTAMP")
    List<Showtimes> findAllUpcomingShowtimes();

}