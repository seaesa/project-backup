package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Account")
@Getter
@Setter
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AccountID")
    private Long accountId;

    @Column(name = "Email", nullable = false, unique = true)
    private String email;

    @Column(name = "Password", nullable = false)
    private String password;

    @Column(name = "FullName")
    private String fullName;

    @Column(name = "PhoneNumber")
    private String phoneNumber;

    @ManyToOne
    @JoinColumn(name = "RoleID", nullable = false)
    private Role role;

    @ManyToOne
    @JoinColumn(name = "BranchID")
    private Branch branch;

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive = true;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "googleAuth")
    private Boolean googleAuth = false;

    @Column
    private LocalDate birthDate;

    @Column(length = 255)
    private String address;

    @Column(columnDefinition = "INT DEFAULT 0")
    private Long loyaltyPoints;
}