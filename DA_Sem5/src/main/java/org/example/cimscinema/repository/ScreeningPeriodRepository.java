package org.example.cimscinema.repository;

import org.example.cimscinema.dto.ScreeningPeriodDTO;
import org.example.cimscinema.entity.ScreeningPeriod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ScreeningPeriodRepository extends JpaRepository<ScreeningPeriod, Integer> {
    @Query("SELECT new org.example.cimscinema.dto.ScreeningPeriodDTO(sp.periodID, " +
            "sp.movie.movieId, m.title, sp.branch.branchId, b.name, sp.startDate, sp.endDate) " +
            "FROM ScreeningPeriod sp " +
            "LEFT JOIN sp.movie m " +
            "LEFT JOIN sp.branch b")
    List<ScreeningPeriodDTO> findAllWithMovieAndBranchNames();
    List<ScreeningPeriod> findByBranch_BranchId(Integer branchId);
    Optional<ScreeningPeriod> findByMovie_MovieIdAndBranch_BranchId(Integer movieId, Integer branchId);
}