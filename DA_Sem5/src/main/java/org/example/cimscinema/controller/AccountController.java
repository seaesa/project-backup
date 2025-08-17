package org.example.cimscinema.controller;

import jakarta.validation.Valid;
import org.example.cimscinema.dto.*;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.repository.BranchRepository;
import org.example.cimscinema.service.AccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class AccountController {

    private final AccountService accountService;
    private final BranchRepository branchRepository;

    @Autowired
    public AccountController(AccountService accountService, BranchRepository branchRepository) {
        this.accountService = accountService;
        this.branchRepository = branchRepository;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AccountViewDTO>> listAccounts() {
        try {
            List<AccountViewDTO> accounts = accountService.viewAllAccounts();
            return ResponseEntity.ok(accounts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> listStaffByBranch(
            @RequestParam(value = "branchId") Long branchId) {
        try {
            List<AccountViewDTO> staff = accountService.findByBranchIdAndRole(branchId, "STAFF");
            return ResponseEntity.ok(staff);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi khi lấy danh sách nhân viên: " + e.getMessage()));
        }
    }

    @GetMapping("/create")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> showCreateForm(@RequestParam("role") String role) {
        String currentRole = accountService.getCurrentUserRole();

        if ("MANAGER".equalsIgnoreCase(role) && !"ROLE_ADMIN".equals(currentRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Không đủ quyền để tạo tài khoản MANAGER"));
        }
        if ("STAFF".equalsIgnoreCase(role) && !("ROLE_ADMIN".equals(currentRole) || "ROLE_MANAGER".equals(currentRole))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Không đủ quyền để tạo tài khoản STAFF"));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("branches", branchRepository.findAll());
        response.put("role", role);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> handleCreateAccount(
            @RequestBody @Valid AccountForm form,
            @RequestParam("role") String role) {
        try {
            String currentRole = accountService.getCurrentUserRole();

            if ("MANAGER".equalsIgnoreCase(role)) {
                if (!"ROLE_ADMIN".equals(currentRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(Map.of("error", "Không đủ quyền để tạo tài khoản MANAGER"));
                }
                accountService.createManager(form.getEmail(), form.getPassword(), form.getFullName(),
                        form.getPhoneNumber(), form.getBranchId());
            } else if ("STAFF".equalsIgnoreCase(role)) {
                if (!"ROLE_ADMIN".equals(currentRole) && !"ROLE_MANAGER".equals(currentRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(Map.of("error", "Không đủ quyền để tạo tài khoản STAFF"));
                }
                accountService.createStaff(form.getEmail(), form.getPassword(), form.getFullName(),
                        form.getPhoneNumber(), form.getBranchId());
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Role không hợp lệ"));
            }

            return ResponseEntity.ok(Map.of("message", "Tạo tài khoản thành công", "redirectTo", "/accounts"));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/ban")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> banAccount(@PathVariable Long id) {
        try {
            accountService.banAccount(id);
            return ResponseEntity.ok(Map.of("message", "Khóa tài khoản thành công"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/unban")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> unbanAccount(@PathVariable Long id) {
        try {
            accountService.unbanAccount(id);
            return ResponseEntity.ok(Map.of("message", "Mở khóa tài khoản thành công"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<Account> getAccountProfile(@RequestParam("email") String email) {
        try {
            Account account = accountService.findByEmail(email);
            if (account == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(account);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Map<String, Object>> updateAccountProfile(@RequestBody @Valid ProfileUpdateDTO form) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String email = auth.getName();
            Account account = accountService.updateAccountProfile(email, form);
            return ResponseEntity.ok(Map.of("message", "Cập nhật thông tin thành công", "account", account));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@Valid @RequestBody ChangePasswordDTO changePasswordDTO) {
        try {
            accountService.changePassword(changePasswordDTO);
            return ResponseEntity.ok("Đổi mật khẩu thành công!");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> updateAccount(
            @PathVariable Long id,
            @RequestBody @Valid AccountUpdateDTO form) {
        try {
            String currentRole = accountService.getCurrentUserRole();

            if ("MANAGER".equalsIgnoreCase(form.getRole()) && !"ROLE_ADMIN".equals(currentRole)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Không đủ quyền để cập nhật tài khoản thành MANAGER"));
            }

            Account updatedAccount = accountService.updateAccount(id, form);
            return ResponseEntity.ok(Map.of(
                    "message", "Cập nhật tài khoản thành công",
                    "account", new AccountViewDTO(
                            updatedAccount.getAccountId(),
                            updatedAccount.getFullName(),
                            updatedAccount.getEmail(),
                            updatedAccount.getPhoneNumber(),
                            updatedAccount.getRole().getRoleName(),
                            updatedAccount.getBranch() != null ? updatedAccount.getBranch().getName() : "",
                            updatedAccount.getIsActive()
                    )
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @GetMapping("/work-history")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ResponseEntity<?> getWorkHistory() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Không tìm thấy thông tin xác thực."));
            }
            String email = auth.getName();
            List<WorkHistoryDTO> workHistory = accountService.getWorkHistory(email);
            return ResponseEntity.ok(workHistory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi hệ thống khi lấy lịch sử công việc: " + e.getMessage()));
        }
    }

//    @GetMapping("/ticket-history")
//    @PreAuthorize("hasAnyRole('CUSTOMER')")
//    public ResponseEntity<?> getTicketHistory(Authentication authentication) {
//        try {
//            if (authentication == null || authentication.getName() == null) {
//                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
//                        .body(Map.of("error", "Không tìm thấy thông tin xác thực."));
//            }
//            String email = authentication.getName();
//            List<TicketHistoryDTO> historyList = accountService.getTicketHistory(email);
//            return ResponseEntity.ok(historyList);
//        } catch (IllegalArgumentException e) {
//            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body(Map.of("error", "Lỗi hệ thống khi lấy lịch sử vé: " + e.getMessage()));
//        }
//    }
}