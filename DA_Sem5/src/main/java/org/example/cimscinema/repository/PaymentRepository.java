package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Payment findByOrderCode(String orderCode);

    @Transactional
    @Modifying
    @Query("UPDATE Payment p SET p.status = :status, p.updatedAt = CURRENT_TIMESTAMP WHERE p.orderCode = :orderCode")
    void updateStatusByOrderCode(String orderCode, String status);
}