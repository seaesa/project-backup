package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Otp")
@Data
public class Otp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "OtpID")
    private Integer otpId;

    @Column(name = "Email", nullable = false)
    private String email;

    @Column(name = "OtpCode", nullable = false, length = 6)
    private String otpCode;

    @Column(name = "CreatedAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "ExpiresAt", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "IsUsed", nullable = false)
    private Boolean isUsed = false;


}