package org.example.cimscinema.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Discount")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Data
public class Discount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DiscountID")
    private Long discountID;

    @Column(name = "DiscountCode", nullable = false, unique = true)
    private String discountCode;

    @Column(name = "Description")
    private String description;

    @Column(name = "DiscountPercentage", nullable = false, precision = 5, scale = 2)
    private BigDecimal discountPercentage;

    @Column(name = "StartDate", nullable = false)
    private LocalDate startDate;

    @Column(name = "EndDate", nullable = false)
    private LocalDate endDate;

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive = true;


    @Column(name = "CreatedAt")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "PointCost", nullable = false)
    private Integer pointCost = 0;

    @Column(name = "UsageLimit", nullable = false)
    private Integer usageLimit;
}
