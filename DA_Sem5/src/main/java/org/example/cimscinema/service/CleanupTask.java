package org.example.cimscinema.service;

import org.example.cimscinema.entity.Otp;
import org.example.cimscinema.repository.OtpRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class CleanupTask {
    private final OtpRepository otpRepository;

    @Autowired
    public CleanupTask(OtpRepository otpRepository) {
        this.otpRepository = otpRepository;
    }

    @Scheduled(fixedRate = 300000) // Chạy mỗi 5 phút
    public void cleanupExpiredOtps() {
        List<Otp> expiredOtps = otpRepository.findAllByExpiresAtBeforeAndIsUsedFalse(LocalDateTime.now());
        for (Otp otp : expiredOtps) {
            otp.setIsUsed(true); // Đánh dấu là đã sử dụng để tránh sử dụng lại
            otpRepository.save(otp);
        }
    }
}