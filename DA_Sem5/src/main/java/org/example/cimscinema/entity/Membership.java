package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Membership")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Membership {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "membershipId")
    private Long membershipId;
    
    @Column(name = "AccountID", nullable = false)
    private Long accountId;
    
    @Column(name = "FullName", columnDefinition = "NVARCHAR(255)", nullable = false)
    private String fullName;
    
    @Column(name = "Email", nullable = false, unique = true, length = 255)
    private String email;
    
    @Column(name = "Phone", nullable = false, length = 20)
    private String phone;
    
    @Column(name = "JoinDate", nullable = false)
    private LocalDate joinDate;
    
    @Column(name = "Status", nullable = false, length = 20)
    private String status = "ACTIVE"; // ACTIVE, INACTIVE, SUSPENDED
    
    @Column(name = "LoyaltyPoints")
    private Integer loyaltyPoints = 0;
    
    @Column(name = "MembershipLevel", length = 20)
    private String membershipLevel = "BRONZE"; // BRONZE, SILVER, GOLD, PLATINUM
    
    @Column(name = "CreatedAt", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;
    
    // Relationship with Account
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "AccountID", referencedColumnName = "AccountID", insertable = false, updatable = false)
    private Account account;
    
    @PrePersist
    protected void onCreate() {
        if (joinDate == null) {
            joinDate = LocalDate.now();
        }
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = "ACTIVE";
        }
        if (membershipLevel == null) {
            membershipLevel = "BRONZE";
        }
        if (loyaltyPoints == null) {
            loyaltyPoints = 0;
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
} 