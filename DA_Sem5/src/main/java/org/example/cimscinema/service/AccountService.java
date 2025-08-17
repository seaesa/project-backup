package org.example.cimscinema.service;

import jakarta.validation.Valid;
import org.example.cimscinema.dto.*;
import org.example.cimscinema.entity.*;
import org.example.cimscinema.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private WorkHistoryRepository workHistoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

//    @Autowired
//    private TicketHistoryRepository ticketHistoryRepository;

    @Autowired
    private ShowtimesRepository showtimesRepository;

    @Autowired
    private SeatRepository seatRepository;

    // Phương thức ghi lịch sử công việc
    private void logWorkHistory(String action, String details, Long affectedAccountId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực để ghi lịch sử công việc.");
        }
        String email = auth.getName();
        Account currentUser = accountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Tài khoản người dùng hiện tại không tồn tại: " + email));

        WorkHistory workHistory = new WorkHistory();
        workHistory.setAccount(currentUser);
        workHistory.setAction(action);
        workHistory.setDetails(details);
        workHistory.setTimestamp(LocalDateTime.now());
        workHistory.setAffectedAccountId(affectedAccountId);
        workHistoryRepository.save(workHistory);
    }

    public Account findByEmail(String email) {
        return accountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Account not found with email: " + email));
    }

    public Account createManager(String email, String password, String fullName, String phoneNumber, Long branchId) {
        Account account = createAccountForRole("MANAGER", email, password, fullName, phoneNumber, branchId);
        logWorkHistory("Tạo tài khoản", "Tạo tài khoản MANAGER với email: " + email, account.getAccountId());
        return account;
    }

    public Account createStaff(String email, String password, String fullName, String phoneNumber, Long branchId) {
        Account account = createAccountForRole("STAFF", email, password, fullName, phoneNumber, branchId);
        logWorkHistory("Tạo tài khoản", "Tạo tài khoản STAFF với email: " + email, account.getAccountId());
        return account;
    }

    private Account createAccountForRole(String roleName, String email, String password,
                                         String fullName, String phoneNumber, Long branchId) {
        if (accountRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        Role role = roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + roleName));

        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> new IllegalArgumentException("Branch not found"));

        Account account = new Account();
        account.setEmail(email);
        account.setPassword(passwordEncoder.encode(password));
        account.setFullName(fullName);
        account.setPhoneNumber(phoneNumber);
        account.setRole(role);
        account.setBranch(branch);
        account.setIsActive(true);
        account.setGoogleAuth(true);
        account.setCreatedAt(LocalDateTime.now());

        return accountRepository.save(account);
    }

    public List<AccountViewDTO> viewAllAccounts() {
        return accountRepository.findAll().stream().map(account -> {
            String roleName = account.getRole() != null ? account.getRole().getRoleName() : "";
            String branchName = account.getBranch() != null ? account.getBranch().getName() : "";
            return new AccountViewDTO(
                    account.getAccountId(),
                    account.getFullName(),
                    account.getEmail(),
                    account.getPhoneNumber(),
                    roleName,
                    branchName,
                    account.getIsActive()
            );
        }).collect(Collectors.toList());
    }

    public List<AccountViewDTO> findByBranchIdAndRole(Long branchId, String roleName) {
        try {
            List<Account> accounts = accountRepository.findByBranchIdAndRoleName(branchId, roleName);
            System.out.println("Accounts found for branchId=" + branchId + ", roleName=" + roleName + ": " + accounts.size());
            return accounts.stream()
                    .map(account -> {
                        System.out.println("Processing account: " + account.getEmail());
                        return new AccountViewDTO(
                                account.getAccountId(),
                                account.getFullName() != null ? account.getFullName() : "",
                                account.getEmail() != null ? account.getEmail() : "",
                                account.getPhoneNumber() != null ? account.getPhoneNumber() : "",
                                account.getRole() != null ? account.getRole().getRoleName() : "",
                                account.getBranch() != null ? account.getBranch().getName() : "",
                                account.getIsActive() != null ? account.getIsActive() : false
                        );
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("Error in findByBranchIdAndRole: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error fetching staff accounts: " + e.getMessage(), e);
        }
    }

    public String getCurrentUserRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getAuthorities().isEmpty()) return null;
        return auth.getAuthorities().iterator().next().getAuthority();
    }

    public void banAccount(Long id) {
        Account acc = accountRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Account not found"));
        acc.setIsActive(false);
        accountRepository.save(acc);
        logWorkHistory("Khóa tài khoản", "Khóa tài khoản với ID: " + id, id);
    }

    public void unbanAccount(Long id) {
        Account acc = accountRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Account not found"));
        acc.setIsActive(true);
        accountRepository.save(acc);
        logWorkHistory("Mở khóa tài khoản", "Mở khóa tài khoản với ID: " + id, id);
    }

    public Account updateAccountProfile(String email, ProfileUpdateDTO form) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Tài khoản không tồn tại"));

        if (form.getPhoneNumber() != null && !form.getPhoneNumber().isEmpty()) {
            if (accountRepository.findByPhoneNumber(form.getPhoneNumber()).isPresent()) {
                throw new IllegalArgumentException("Số điện thoại đã được sử dụng bởi tài khoản khác");
            }
            if (account.getPhoneNumber() != null && !account.getPhoneNumber().isEmpty()) {
                throw new IllegalArgumentException("Không thể thay đổi số điện thoại.");
            }
            account.setPhoneNumber(form.getPhoneNumber());
        }

        account.setFullName(form.getFullName());
        if (form.getBirthDate() != null) {
            try {
                account.setBirthDate(LocalDate.parse(form.getBirthDate()));
            } catch (DateTimeParseException e) {
                throw new IllegalArgumentException("Định dạng ngày sinh không hợp lệ.");
            }
        }
        account.setAddress(form.getAddress());

        Account updatedAccount = accountRepository.save(account);
        logWorkHistory("Cập nhật hồ sơ", "Cập nhật hồ sơ cho email: " + email, account.getAccountId());
        return updatedAccount;
    }

    public void changePassword(@Valid ChangePasswordDTO changePasswordDTO) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực. Vui lòng đăng nhập lại.");
        }
        String email = auth.getName();

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Tài khoản không tồn tại"));

        if (!changePasswordDTO.getNewPassword().equals(changePasswordDTO.getConfirmPassword())) {
            throw new IllegalArgumentException("Mật khẩu mới và xác nhận mật khẩu không khớp");
        }

        if (account.getPassword() == null || account.getPassword().isEmpty()) {
            account.setPassword(passwordEncoder.encode(changePasswordDTO.getNewPassword()));
        } else {
            if (!passwordEncoder.matches(changePasswordDTO.getCurrentPassword(), account.getPassword())) {
                throw new IllegalArgumentException("Mật khẩu hiện tại không đúng");
            }
            account.setPassword(passwordEncoder.encode(changePasswordDTO.getNewPassword()));
        }

        accountRepository.save(account);
        logWorkHistory("Đổi mật khẩu", "Đổi mật khẩu cho email: " + email, account.getAccountId());
    }

    public Account updateAccount(Long id, AccountUpdateDTO form) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tài khoản không tồn tại"));

        Role role = roleRepository.findByRoleName(form.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Vai trò không hợp lệ: " + form.getRole()));

        Branch branch = branchRepository.findById(form.getBranchId())
                .orElseThrow(() -> new IllegalArgumentException("Chi nhánh không tồn tại"));

        account.setRole(role);
        account.setBranch(branch);

        Account updatedAccount = accountRepository.save(account);
        logWorkHistory("Cập nhật tài khoản", "Cập nhật vai trò/chi nhánh cho tài khoản ID: " + id, id);
        return updatedAccount;
    }

    public List<WorkHistoryDTO> getWorkHistory(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Tài khoản không tồn tại"));
        List<WorkHistory> workHistories = workHistoryRepository.findByAccount(account);
        return workHistories.stream()
                .map(work -> new WorkHistoryDTO(
                        work.getId(),
                        work.getAction(),
                        work.getDetails(),
                        work.getTimestamp()
                ))
                .collect(Collectors.toList());
    }
}
