package org.example.cimscinema.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class OtpService {
    private final Map<String, String> otpStore = new HashMap<>();
    private final Map<String, Long> otpTimestamps = new HashMap<>();
    private static final int OTP_EXPIRY_MINUTES = 1; // OTP hết hạn sau 10 phút
    private final JavaMailSender mailSender;

    @Autowired
    public OtpService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public String generateOtp(String email) {
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpStore.put(email, otp);
        otpTimestamps.put(email, System.currentTimeMillis());

        // Gửi email chứa OTP
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Your OTP for Verify");
        message.setText("Your OTP is: " + otp + ". It is valid for " + OTP_EXPIRY_MINUTES + " minutes.");
        try {
            mailSender.send(message);
            System.out.println("OTP email sent to " + email + " with code: " + otp); // Debug
        } catch (Exception e) {
            System.out.println("Failed to send OTP email to " + email + ": " + e.getMessage());
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage());
        }

        return otp; // Trả về OTP (dùng để debug, có thể bỏ nếu không cần)
    }

    public boolean verifyOtp(String email, String otp) {
        String storedOtp = otpStore.get(email);
        if (storedOtp == null) {
            return false;
        }
        Long timestamp = otpTimestamps.get(email);
        if (timestamp == null || (System.currentTimeMillis() - timestamp) > OTP_EXPIRY_MINUTES * 60 * 1000) {
            otpStore.remove(email);
            otpTimestamps.remove(email);
            return false;
        }
        boolean isValid = storedOtp.equals(otp);
        if (isValid) {
            otpStore.remove(email);
            otpTimestamps.remove(email);
        }
        return isValid;
    }

    public void clearOtp(String email) {
        otpStore.remove(email);
        otpTimestamps.remove(email);
    }
}