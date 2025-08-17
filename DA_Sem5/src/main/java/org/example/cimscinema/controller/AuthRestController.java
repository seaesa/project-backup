package org.example.cimscinema.controller;

import jakarta.validation.Valid;
import org.example.cimscinema.dto.LoginDTO;
import org.example.cimscinema.dto.OtpDTO;
import org.example.cimscinema.dto.UserDTO;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.repository.AccountRepository;
import org.example.cimscinema.service.JwtService;
import org.example.cimscinema.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class AuthRestController {

    private final UserService userService;
    private final AccountRepository accountRepository;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;

    @Autowired
    public AuthRestController(UserService userService, AccountRepository accountRepository, UserDetailsService userDetailsService, JwtService jwtService) {
        this.userService = userService;
        this.accountRepository = accountRepository;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid LoginDTO loginDTO) {
        UserService.LoginResult result = userService.login(loginDTO);
        if (result.isSuccess()) {
            UserDetails userDetails = userDetailsService.loadUserByUsername(loginDTO.getIdentifier());
            Authentication auth = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(auth);

            String role = result.getRole();
            Account account = result.getAccount();
            String fullName = (account != null) ? account.getFullName() : loginDTO.getIdentifier();

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Đăng nhập thành công");
            response.put("role", role);
            response.put("redirectTo", "/dashboard");
            response.put("fullName", fullName);
            response.put("email", account.getEmail());

            // ✅ Cho phép branch null
            response.put("branchId", account.getBranch() != null ? account.getBranch().getBranchId() : null);

            response.put("token", result.getToken());
            response.put("accountId", account.getAccountId());

            return ResponseEntity.ok(response);
        } else {
            System.out.println("Login failed - Error: " + result.getErrorMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", result.getErrorMessage()));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody @Valid OtpDTO otpDTO) {
        if (userService.verifyOtpAndActivate(otpDTO.getEmail(), otpDTO.getOtp())) {
            return ResponseEntity.ok(Map.of("message", "OTP verified"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Invalid OTP"));
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<?> resendOtp(@RequestParam String email) {
        try {
            userService.getOtpService().clearOtp(email);
            userService.getOtpService().generateOtp(email);
            return ResponseEntity.ok(Map.of("message", "OTP đã được gửi lại"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Gửi OTP thất bại: " + e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email) {
        if (!userService.emailExists(email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email không tồn tại"));
        }
        userService.getOtpService().generateOtp(email);
        return ResponseEntity.ok(Map.of("message", "OTP đã được gửi đến email của bạn."));
    }

    @PostMapping("/verify-otp-forgot")
    public ResponseEntity<?> verifyOtpForgot(@RequestBody @Valid OtpDTO otpDTO) {
        if (userService.getOtpService().verifyOtp(otpDTO.getEmail(), otpDTO.getOtp())) {
            return ResponseEntity.ok(Map.of("message", "OTP verified"));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid OTP"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            String password = payload.get("password");
            String confirmPassword = payload.get("confirmPassword");

            // Kiểm tra email
            if (email == null || email.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email không được để trống!"));
            }

            // Kiểm tra mật khẩu và xác nhận mật khẩu
            if (password == null || confirmPassword == null || !password.equals(confirmPassword)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Mật khẩu xác nhận không khớp!"));
            }

            // Kiểm tra độ dài mật khẩu
            if (password.length() < 8) {
                return ResponseEntity.badRequest().body(Map.of("error", "Mật khẩu phải có ít nhất 8 ký tự!"));
            }

            userService.resetPassword(email, password);
            return ResponseEntity.ok(Map.of(
                    "message", "Đổi mật khẩu thành công!",
                    "redirectTo", "/login"
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @Valid UserDTO userDTO) {
        try {
            if(accountRepository.findByEmail(userDTO.getEmail()).isPresent() &&
                    accountRepository.findByPhoneNumber(userDTO.getPhoneNumber()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email và số điện thoại đã tồn tại"));
            }
            // Kiểm tra xem email hoặc số điện thoại đã tồn tại chưa
            if (accountRepository.findByEmail(userDTO.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email đã tồn tại"));
            }
            if (accountRepository.findByPhoneNumber(userDTO.getPhoneNumber()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Số điện thoại đã tồn tại"));
            }

            // Kiểm tra mật khẩu khớp
            if (!userDTO.getPassword().equals(userDTO.getConfirmPassword())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Mật khẩu xác nhận không khớp"));
            }

            // Gọi registerUser để tạo tài khoản tạm và nhận OTP
            String otp = userService.registerUser(userDTO);
            // OTP đã được tạo và lưu trong tempAccountStorage, không cần thêm gọi generateOtp

            return ResponseEntity.ok(Map.of(
                    "message", "Đăng ký thành công. Vui lòng xác minh OTP.",
                    "email", userDTO.getEmail(),
                    "redirectTo", "/verify-otp"
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Đăng ký thất bại: " + e.getMessage()));
        }
    }

    @GetMapping("/user-info")
    public ResponseEntity<?> getUserInfo(Authentication authentication) {
        System.out.println("User-info called with authentication: " + authentication);
        try {
            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Bạn chưa đăng nhập"));
            }

            String email = authentication.getName();
            Optional<Account> accountOpt = accountRepository.findByEmail(email);
            if (accountOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Không tìm thấy tài khoản"));
            }

            Account account = accountOpt.get();
            if (!account.getIsActive()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Tài khoản của bạn đã bị vô hiệu hóa"));
            }

            if (!account.getRole().getRoleName().equalsIgnoreCase("USER")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Chỉ người dùng mới được phép đăng nhập bằng Google"));
            }

            String token = jwtService.generateToken(account.getEmail(), account.getRole().getRoleName());

            return ResponseEntity.ok(Map.of(
                    "email", account.getEmail(),
                    "fullName", account.getFullName(),
                    "role", account.getRole().getRoleName(),
                    "token", token,
                    "accountId", account.getAccountId()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @GetMapping("/dashboard")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getDashboard() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String identifier;
        if (principal instanceof UserDetails) {
            identifier = ((UserDetails) principal).getUsername();
        } else {
            identifier = principal.toString();
        }

        Optional<Account> accountOpt = accountRepository.findByPhoneOrEmailAndIsActive(identifier);
        if (accountOpt.isPresent()) {
            Account account = accountOpt.get();
            String role = account.getRole().getRoleName().toUpperCase();
            String redirectPath = switch (role) {
                case "ADMIN" -> "/dashboard/admin-dashboard";
                case "MANAGER" -> "/dashboard/manager-dashboard";
                case "STAFF" -> "/dashboard/staff-dashboard";
                default -> "/dashboard/user-dashboard";
            };
            return ResponseEntity.ok(Map.of("redirectTo", redirectPath, "fullName", account.getFullName()));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
    }

    @GetMapping("/dashboard/admin-dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminDashboard() {
        return ResponseEntity.ok(Map.of("message", "Admin Dashboard"));
    }

    @GetMapping("/dashboard/manager-dashboard")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<?> managerDashboard() {
        return ResponseEntity.ok(Map.of("message", "Manager Dashboard"));
    }

    @GetMapping("/dashboard/staff-dashboard")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<?> staffDashboard() {
        return ResponseEntity.ok(Map.of("message", "Staff Dashboard"));
    }

    @GetMapping("/dashboard/user-dashboard")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> userDashboard() {
        return ResponseEntity.ok(Map.of("message", "User Dashboard"));
    }
}