package org.example.cimscinema.dto;


import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OtpDTO {
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "OTP is required")
    private String otp;
}
