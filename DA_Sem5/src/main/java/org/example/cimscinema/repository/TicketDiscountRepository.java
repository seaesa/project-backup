package org.example.cimscinema.repository;

import org.example.cimscinema.entity.TicketDiscount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TicketDiscountRepository extends JpaRepository<TicketDiscount, Long> {
}