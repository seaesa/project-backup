package org.example.cimscinema.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ProfileUpdateDTO {
    @NotBlank(message = "ten khong duoc de trong")
    private String fullName;

    @Pattern(regexp = "^\\+?[0-9]\\d{1,14}$|^$", message = "Số điện thoại không hợp lệ")
    private String phoneNumber; // Tùy chọn, chỉ cập nhật nếu chưa có

    @NotBlank(message = "Ngay sinh khong duoc de trong")
    private String birthDate;

    @NotBlank(message = "Dia chi khong duoc de trong")
    private String address;

    // Không bao gồm loyaltyPoints để tránh lạm dụng
}