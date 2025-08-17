package org.example.cimscinema.repository;


import org.example.cimscinema.entity.Otp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OtpRepository extends JpaRepository<Otp, Integer> {
    List<Otp> findAllByExpiresAtBeforeAndIsUsedFalse(LocalDateTime dateTime);
}