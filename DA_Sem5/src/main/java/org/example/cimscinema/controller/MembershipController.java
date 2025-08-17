package org.example.cimscinema.controller;

import jakarta.validation.Valid;
import org.example.cimscinema.dto.MembershipDTO;
import org.example.cimscinema.dto.MembershipResponseDTO;
import org.example.cimscinema.service.MembershipService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/memberships")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class MembershipController {

    @Autowired
    private MembershipService membershipService;

    // Create new membership
    @PostMapping
    public ResponseEntity<?> createMembership(@Valid @RequestBody MembershipDTO membershipDTO) {
        try {
            MembershipResponseDTO membership = membershipService.createMembership(membershipDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(membership);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Lỗi tạo membership",
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi tạo membership"
            ));
        }
    }

    // Get all memberships
    @GetMapping
    public ResponseEntity<List<MembershipResponseDTO>> getAllMemberships() {
        try {
            List<MembershipResponseDTO> memberships = membershipService.getAllMemberships();
            return ResponseEntity.ok(memberships);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get membership by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getMembershipById(@PathVariable Long id) {
        try {
            Optional<MembershipResponseDTO> membership = membershipService.getMembershipById(id);
            if (membership.isPresent()) {
                return ResponseEntity.ok(membership.get());
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi lấy thông tin membership"
            ));
        }
    }

    // Get membership by account ID
    @GetMapping("/account/{accountId}")
    public ResponseEntity<?> getMembershipByAccountId(@PathVariable Long accountId) {
        try {
            Optional<MembershipResponseDTO> membership = membershipService.getMembershipByAccountId(accountId);
            if (membership.isPresent()) {
                return ResponseEntity.ok(membership.get());
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi lấy thông tin membership"
            ));
        }
    }


    // Update membership
    @PutMapping("/{id}")
    public ResponseEntity<?> updateMembership(@PathVariable Long id, @Valid @RequestBody MembershipDTO membershipDTO) {
        try {
            MembershipResponseDTO updatedMembership = membershipService.updateMembership(id, membershipDTO);
            return ResponseEntity.ok(updatedMembership);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Lỗi cập nhật membership",
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi cập nhật membership"
            ));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateMembershipStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Lỗi validation",
                        "message", "Status không được để trống"
                ));
            }
            MembershipResponseDTO updatedMembership = membershipService.updateMembershipStatus(id, status);
            return ResponseEntity.ok(updatedMembership);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Lỗi cập nhật status",
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi cập nhật status"
            ));
        }
    }

    // Update loyalty points
    @PatchMapping("/{id}/points")
    public ResponseEntity<?> updateLoyaltyPoints(@PathVariable Long id, @RequestBody Map<String, Integer> request) {
        try {
            Integer points = request.get("points");
            if (points == null || points < 0) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Lỗi validation",
                        "message", "Points phải là số dương"
                ));
            }

            MembershipResponseDTO updatedMembership = membershipService.updateLoyaltyPoints(id, points);
            return ResponseEntity.ok(updatedMembership);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Lỗi cập nhật points",
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi cập nhật points"
            ));
        }
    }

    // Delete membership
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMembership(@PathVariable Long id) {
        try {
            membershipService.deleteMembership(id);
            return ResponseEntity.ok(Map.of(
                    "message", "Xóa membership thành công"
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Lỗi xóa membership",
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi xóa membership"
            ));
        }
    }

    // Search memberships
    @GetMapping("/search")
    public ResponseEntity<List<MembershipResponseDTO>> searchMemberships(@RequestParam String keyword) {
        try {
            List<MembershipResponseDTO> memberships = membershipService.searchMemberships(keyword);
            return ResponseEntity.ok(memberships);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get memberships by status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<MembershipResponseDTO>> getMembershipsByStatus(@PathVariable String status) {
        try {
            List<MembershipResponseDTO> memberships = membershipService.getMembershipsByStatus(status);
            return ResponseEntity.ok(memberships);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get membership by phone
    @GetMapping("/phone/{phone}")
    public ResponseEntity<?> getMembershipByPhone(@PathVariable String phone) {
        try {
            Optional<MembershipResponseDTO> membership = membershipService.getMembershipByPhone(phone);
            if (membership.isPresent()) {
                return ResponseEntity.ok(membership.get());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                        "error", "Không tìm thấy",
                        "message", "Không tìm thấy thành viên với số điện thoại này"
                ));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "Lỗi hệ thống",
                    "message", "Có lỗi xảy ra khi lấy thông tin thành viên: " + e.getMessage()
            ));
        }
    }

}