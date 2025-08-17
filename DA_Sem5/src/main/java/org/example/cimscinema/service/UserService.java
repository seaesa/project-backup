package org.example.cimscinema.service;

import org.example.cimscinema.dto.LoginDTO;
import org.example.cimscinema.dto.UserDTO;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.repository.AccountRepository;
import org.example.cimscinema.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserService {
    private final AccountRepository accountRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;

    private final Map<String, Account> tempAccountStorage = new ConcurrentHashMap<>();

    @Autowired
    public UserService(AccountRepository accountRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       OtpService otpService,
                       UserDetailsService userDetailsService,
                       JwtService jwtService) {
        this.accountRepository = accountRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.otpService = otpService;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    public OtpService getOtpService() {
        return otpService;
    }

    public boolean emailExists(String email) {
        return accountRepository.findByEmail(email).isPresent();
    }

    public void resetPassword(String email, String newPassword) {
        Optional<Account> accountOpt = accountRepository.findByEmail(email);
        if (accountOpt.isPresent()) {
            Account account = accountOpt.get();
            account.setPassword(passwordEncoder.encode(newPassword));
            accountRepository.save(account);
        } else {
            throw new RuntimeException("Tài khoản không được tìm thấy với email: " + email);
        }
    }

    public String registerUser(UserDTO userDTO) {
        Account account = new Account();
        account.setEmail(userDTO.getEmail());
        account.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        account.setFullName(userDTO.getFullName());
        account.setPhoneNumber(userDTO.getPhoneNumber());
        account.setRole(roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new RuntimeException("Default role 'USER' not found")));
        account.setIsActive(false);
        account.setGoogleAuth(true);

        tempAccountStorage.put(userDTO.getEmail(), account);
        return otpService.generateOtp(userDTO.getEmail());
    }

    public boolean verifyOtpAndActivate(String email, String otp) {
        if (otpService.verifyOtp(email, otp)) {
            Account account = tempAccountStorage.get(email);
            if (account != null) {
                account.setIsActive(true);
                accountRepository.save(account);
                tempAccountStorage.remove(email);
                otpService.clearOtp(email);
                return true;
            }
        }
        return false;
    }

    public LoginResult login(LoginDTO loginDTO) {
        Optional<Account> accountOpt = accountRepository.findByPhoneOrEmailAndIsActive(loginDTO.getIdentifier());
        if (accountOpt.isEmpty()) {
            return new LoginResult(false, "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa", null, null);
        }
        Account account = accountOpt.get();
        if(account.getIsActive()){

        }
        if (!passwordEncoder.matches(loginDTO.getPassword(), account.getPassword())) {
            return new LoginResult(false, "Sai mật khẩu", null, null);
        }
        String token = jwtService.generateToken(account.getEmail(), account.getRole().getRoleName()); // <--- tạo token tại đây
        return new LoginResult(true, null, account, token);
    }

    public static class LoginResult {
        private final boolean success;
        private final String errorMessage;
        private final Account account;
        private final String token;

        public LoginResult(boolean success, String errorMessage, Account account, String token) {
            this.success = success;
            this.errorMessage = errorMessage;
            this.account = account;
            this.token = token;
        }

        public boolean isSuccess() {
            return success;
        }

        public String getErrorMessage() {
            return errorMessage != null ? errorMessage : "Đăng nhập thất bại";
        }

        public Account getAccount() {
            return account;
        }

        public String getRole() {
            return account != null ? account.getRole().getRoleName().toUpperCase() : "USER";
        }

        public String getToken() {
            return token;
        }
    }

    public Account processGoogleLogin(String email, String fullName) {
        Optional<Account> accountOpt = accountRepository.findByEmail(email);

        if (accountOpt.isPresent()) {
            Account account = accountOpt.get();
            if (account.getGoogleAuth() == null || !account.getGoogleAuth()) {
                throw new IllegalStateException("Email đã được sử dụng cho phương thức đăng nhập khác.");
            }
            if (!account.getIsActive()) {
                throw new IllegalStateException("Tài khoản của bạn đã bị vô hiệu hóa.");
            }
            if (!account.getRole().getRoleName().equalsIgnoreCase("USER")) {
                throw new IllegalStateException("Chỉ khách hàng được đăng nhập bằng tài khoản Google");
            }
            return account;
        } else {
            Account newAccount = new Account();
            newAccount.setEmail(email);
            newAccount.setFullName(fullName);
            newAccount.setPassword(""); // Không cần password cho Google auth
            newAccount.setRole(roleRepository.findByRoleName("USER")
                    .orElseThrow(() -> new IllegalStateException("Default role 'USER' not found")));
            newAccount.setIsActive(true);
            newAccount.setGoogleAuth(true);
            return accountRepository.save(newAccount);
        }
    }
}