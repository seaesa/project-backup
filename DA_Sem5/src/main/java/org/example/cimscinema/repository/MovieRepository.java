
package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Movie;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Integer> {
    Page<Movie> findAll(Pageable pageable);

    List<Movie> findByStatus(String status);

    @Query("SELECT m FROM Movie m WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :title, '%'))")
    Page<Movie> findByTitleContainingIgnoreCase(@Param("title") String title, Pageable pageable);

    @Query("SELECT m FROM Movie m WHERE (:status IS NULL OR :status = '' OR m.status = :status) " +
            "AND (:genre IS NULL OR :genre = '' OR m.genre = :genre) " +
            "AND (:title IS NULL OR :title = '' OR LOWER(m.title) LIKE LOWER(CONCAT('%', :title, '%')))")
    Page<Movie> findByTitleAndStatusAndGenre(
            @Param("title") String title,
            @Param("status") String status,
            @Param("genre") String genre,
            Pageable pageable);

    @Query("SELECT DISTINCT m.genre FROM Movie m ORDER BY m.genre")
    List<String> findDistinctGenres();

    @Query("SELECT DISTINCT m.status FROM Movie m ORDER BY m.status")
    List<String> findDistinctStatuses();

    @Query("SELECT DISTINCT m FROM Movie m " +
            "JOIN ScreeningPeriod sp ON sp.movie.movieId = m.movieId " +
            "WHERE sp.branch.branchId = :branchId")
    List<Movie> findMoviesWithScreeningPeriodByBranch(@Param("branchId") Integer branchId);
}
