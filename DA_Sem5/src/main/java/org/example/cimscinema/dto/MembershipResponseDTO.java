package org.example.cimscinema.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MembershipResponseDTO {
    
    private Long membershipId;
    private Long accountId;
    private String fullName;
    private String email;
    private String phone;
    private LocalDate joinDate;
    private String status;
    private Integer loyaltyPoints;
    private String membershipLevel;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String accountUsername;
    private String accountEmail;
} 