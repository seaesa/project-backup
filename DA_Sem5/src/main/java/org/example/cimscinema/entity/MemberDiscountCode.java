package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "MemberDiscountCode")
@Data
public class MemberDiscountCode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RedeemedID")
    private Long redeemedID;

    @Column(name = "MembershipID", nullable = false)
    private Long membershipID;

    @Column(name = "DiscountID", nullable = false)
    private Long discountID;

    @Column(name = "DiscountCode", nullable = false)
    private String discountCode;

    @Column(name = "RedeemedAt", nullable = false)
    private LocalDateTime redeemedAt = LocalDateTime.now();

    @Column(name = "IsUsed", nullable = false)
    private boolean isUsed = false;  // Mặc định là chưa sử dụng

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MembershipID", referencedColumnName = "MembershipID", insertable = false, updatable = false)
    private Membership membership;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "DiscountID", referencedColumnName = "DiscountID", insertable = false, updatable = false)
    private Discount discount;

}