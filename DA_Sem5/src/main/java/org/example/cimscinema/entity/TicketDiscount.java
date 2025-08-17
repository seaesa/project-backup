package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Table(name = "TicketDiscount")
@Data
public class TicketDiscount {
    @Id
    @Column(name = "TicketID")
    private Long ticketId;

    @Column(name = "DiscountID")
    private Long discountId;

    @Column(name = "DiscountAmount")
    private BigDecimal discountAmount;
}