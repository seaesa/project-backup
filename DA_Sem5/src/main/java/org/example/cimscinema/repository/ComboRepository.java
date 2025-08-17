package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Combo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComboRepository extends JpaRepository<Combo, Integer> {
    List<Combo> findByBranchId(Integer branchId);
}