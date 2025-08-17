package org.example.cimscinema.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserDTO {
    @NotBlank(message = "Số điện thoại là bắt buộc")
    @Size(min = 8, max = 15, message = "Số điện thoại phải có từ 8 đến 15 chữ số")
    @Pattern(regexp = "^\\+?[0-9]\\d{1,14}$", message = "Số điện thoại không hợp lệ")
    private String phoneNumber;

    @NotBlank(message = "Mật khẩu là bắt buộc")
    @Size(min = 8, message = "Mật khẩu phải có ít nhất 8 ký tự")
    private String password;

    @NotBlank(message = "Xác nhận mật khẩu là bắt buộc")
    @Size(min = 8, message = "Xác nhận mật khẩu phải có ít nhất 8 ký tự")
    private String confirmPassword;

    @NotBlank(message = "Email là bắt buộc")
    @Email(message = "Định dạng email không hợp lệ")
    private String email;

    @NotBlank(message = "Họ và tên là bắt buộc")
    private String fullName;
}