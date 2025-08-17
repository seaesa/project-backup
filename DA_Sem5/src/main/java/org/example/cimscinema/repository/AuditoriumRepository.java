package org.example.cimscinema.repository;

import org.example.cimscinema.dto.AuditoriumDTO;
import org.example.cimscinema.entity.Auditorium;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface AuditoriumRepository extends JpaRepository<Auditorium, Integer> {
    @Query("""
        SELECT new org.example.cimscinema.dto.AuditoriumDTO(
            a.auditoriumID,
            a.branch.branchId,
            a.branch.name,
            a.name,
            a.capacity,
            a.equipment,
            a.status,
            a.createdAt,
            a.updatedAt
        )
        FROM Auditorium a
    """)
    List<AuditoriumDTO> findAllWithBranchDetails();

    @Query("""
        SELECT new org.example.cimscinema.dto.AuditoriumDTO(
            a.auditoriumID,
            a.branch.branchId,
            a.branch.name,
            a.name,
            a.capacity,
            a.equipment,
            a.status,
            a.createdAt,
            a.updatedAt
        )
        FROM Auditorium a
        WHERE a.auditoriumID = :id
    """)
    Optional<AuditoriumDTO> findByIdWithBranchDetails(Integer id);

    List<Auditorium> findByBranchBranchId(Long branchId);
    List<Auditorium> findByStatus(String status);

    @Query("SELECT DISTINCT a.status FROM Auditorium a")
    List<String> findAllDistinctStatuses();
}