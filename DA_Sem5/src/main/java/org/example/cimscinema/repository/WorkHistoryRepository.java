package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Account;
import org.example.cimscinema.entity.WorkHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkHistoryRepository extends JpaRepository<WorkHistory, Long> {
    List<WorkHistory> findByAccount(Account account);
}