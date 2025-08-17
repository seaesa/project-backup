package org.example.cimscinema.controller;

import org.example.cimscinema.dto.LoyaltyHistoryResponseDTO;
import org.example.cimscinema.dto.MembershipResponseDTO;
import org.example.cimscinema.dto.PaymentRequestDTO;
import org.example.cimscinema.dto.PaymentResponseDTO;
import org.example.cimscinema.entity.Payment;
import org.example.cimscinema.entity.Seat;
import org.example.cimscinema.entity.Ticket;
import org.example.cimscinema.entity.Membership;
import org.example.cimscinema.repository.PaymentRepository;
import org.example.cimscinema.repository.SeatRepository;
import org.example.cimscinema.repository.TicketRepository;
import org.example.cimscinema.service.PayOSService;
import org.example.cimscinema.service.MembershipService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    @Autowired
    private PayOSService payOSService;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private MembershipService membershipService;

    @Value("${frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @PostMapping("/initiate")
    public ResponseEntity<?> initiatePayment(@RequestBody PaymentRequestDTO request) {
        try {
            System.out.println("Nhận yêu cầu thanh toán: " + request);
            // Kiểm tra dữ liệu
            if (request.getOrderCode() == null || request.getOrderCode().isEmpty()) {
                throw new IllegalArgumentException("orderCode không hợp lệ");
            }
            if (request.getAmount() <= 0) {
                throw new IllegalArgumentException("amount phải lớn hơn 0");
            }
            if (request.getDescription() == null || request.getDescription().isEmpty()) {
                throw new IllegalArgumentException("description không hợp lệ");
            }
            if (request.getDescription().length() > 25) {
                throw new IllegalArgumentException("Mô tả tối đa 25 ký tự");
            }
            if (request.getTicketIds() == null || request.getTicketIds().isEmpty()) {
                throw new IllegalArgumentException("ticketIds không hợp lệ");
            }
            if (request.getReturnUrl() == null || request.getReturnUrl().isEmpty()) {
                throw new IllegalArgumentException("returnUrl không hợp lệ");
            }
            if (request.getCancelUrl() == null || request.getCancelUrl().isEmpty()) {
                throw new IllegalArgumentException("cancelUrl không hợp lệ");
            }
            if (request.getAccountId() == null) {
                throw new IllegalArgumentException("accountId không hợp lệ");
            }

            PaymentResponseDTO response = payOSService.createPaymentLink(request);
            if ("00".equals(response.getCode())) {
                System.out.println("Tạo link thanh toán thành công: " + response);
                return ResponseEntity.ok(response);
            } else {
                throw new RuntimeException(response.getDesc());
            }
        } catch (IllegalArgumentException e) {
            System.err.println("Lỗi yêu cầu thanh toán: " + e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Lỗi khi tạo link thanh toán: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        } catch (Exception e) {
            System.err.println("Lỗi server khi tạo thanh toán: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Lỗi server: " + e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @GetMapping("/success")
    public ResponseEntity<?> handleSuccess(@RequestParam Map<String, String> allParams) {
        System.out.println("Nhận yêu cầu /success với params: " + allParams);
        String orderCode = allParams.get("orderCode");
        String status = allParams.get("status");

        try {
            if (orderCode == null || status == null) {
                throw new IllegalStateException("Thiếu orderCode hoặc status");
            }

            String normalizedStatus = "SUCCESS".equalsIgnoreCase(status) || "PAID".equalsIgnoreCase(status)
                    ? "SUCCESS" : status.toUpperCase();
            System.out.println("Normalized status: " + normalizedStatus);

            if ("SUCCESS".equals(normalizedStatus)) {
                System.out.println("Calling payOSService.updatePaymentStatus for orderCode: " + orderCode);
                payOSService.updatePaymentStatus(orderCode, "SUCCESS");
                String redirectUrl = frontendUrl + "/payment-success?orderCode=" + orderCode;
                System.out.println("Redirecting to: " + redirectUrl);
                return ResponseEntity.status(302).header("Location", redirectUrl).build();
            } else {
                System.out.println("Updating payment status to FAILED for orderCode: " + orderCode);
                payOSService.updatePaymentStatus(orderCode, "FAILED");
                String redirectUrl = frontendUrl + "/payment-failure?error=Thanh toán không thành công";
                return ResponseEntity.status(302).header("Location", redirectUrl).build();
            }
        } catch (Exception e) {
            System.err.println("Error in handleSuccess: " + e.getMessage());
            e.printStackTrace();
            String errorMessage = URLEncoder.encode(e.getMessage(), StandardCharsets.UTF_8);
            String redirectUrl = frontendUrl + "/payment-failure?error=" + errorMessage;
            return ResponseEntity.status(302).header("Location", redirectUrl).build();
        }
    }

    @GetMapping("/cancel")
    public ResponseEntity<?> handleCancel(@RequestParam Map<String, String> allParams) {
        System.out.println("Nhận yêu cầu /cancel với params: " + allParams);
        String orderCode = allParams.get("orderCode");

        try {
            if (orderCode != null) {
                payOSService.cancelPayment(orderCode);
                String redirectUrl = frontendUrl + "/payment-cancel?orderCode=" + orderCode;
                return ResponseEntity.status(302).header("Location", redirectUrl).build();
            } else {
                throw new IllegalStateException("Không tìm thấy orderCode để hủy thanh toán");
            }
        } catch (Exception e) {
            e.printStackTrace();
            String errorMessage = URLEncoder.encode(e.getMessage(), StandardCharsets.UTF_8);
            String redirectUrl = frontendUrl + "/payment-failure?error=" + errorMessage;
            return ResponseEntity.status(302).header("Location", redirectUrl).build();
        }
    }

    @GetMapping("/{orderCode}")
    public ResponseEntity<?> getPaymentDetails(@PathVariable String orderCode) {
        try {
            Payment payment = paymentRepository.findByOrderCode(orderCode);
            if (payment == null) {
                throw new IllegalArgumentException("Không tìm thấy giao dịch với orderCode: " + orderCode);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("orderCode", payment.getOrderCode());
            response.put("amount", payment.getAmount());
            response.put("description", payment.getDescription());
            response.put("status", payment.getStatus());
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Lỗi server: " + e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @PostMapping("/update-status")
    public ResponseEntity<?> updatePaymentStatus(@RequestBody Map<String, String> request) {
        try {
            String orderCode = request.get("orderCode");
            String status = request.get("status");

            if (orderCode == null || status == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Thiếu orderCode hoặc status"));
            }

            Payment payment = paymentRepository.findByOrderCode(orderCode);
            if (payment == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy giao dịch với orderCode: " + orderCode));
            }

            if ("PAID".equalsIgnoreCase(status) && !"PAID".equalsIgnoreCase(payment.getStatus())) {
                payment.setStatus("PAID");
                payment.setUpdatedAt(LocalDateTime.now());
                paymentRepository.save(payment);

                // Cập nhật trạng thái vé
                List<Ticket> tickets = ticketRepository.findByTransactionId(orderCode);
                if (tickets.isEmpty()) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy vé cho orderCode: " + orderCode));
                }

                // Kiểm tra accountId nhất quán
                Long accountId = tickets.get(0).getAccountId();
                if (tickets.stream().map(Ticket::getAccountId).distinct().count() > 1) {
                    throw new IllegalStateException("Nhiều accountId được tìm thấy trong vé cho orderCode: " + orderCode);
                }

                // Cập nhật loyaltyPoints
                Optional<MembershipResponseDTO> membershipOpt = membershipService.getMembershipByAccountId(accountId);
                if (membershipOpt.isPresent()) {
                    Membership membership = membershipService.convertToEntity(membershipOpt.get());
                    int currentPoints = membership.getLoyaltyPoints() != null ? membership.getLoyaltyPoints() : 0;
                    int pointsToAdd = (int) Math.floor(payment.getAmount() / 1000.0);
                    int newPoints = currentPoints + pointsToAdd;

                    membershipService.updateLoyaltyPoints(membership.getMembershipId(), newPoints);
                    System.out.println("Updated loyalty points for membershipId: " + membership.getMembershipId() +
                            ", added: " + pointsToAdd + ", new total: " + newPoints);
                } else {
                    System.out.println("No membership found for accountId: " + accountId + ", skipping loyalty points update");
                }

                // Cập nhật trạng thái
                for (Ticket ticket : tickets) {
                    ticket.setStatus("PAID");
                    ticketRepository.save(ticket);

                    // Cập nhật trạng thái ghế
                    Seat seat = seatRepository.findById(ticket.getSeatId()).orElse(null);
                    if (seat != null) {
                        seat.setIsAvailable(false);
                        seatRepository.save(seat);
                    }
                }

                // Gửi email xác nhận
                payOSService.sendPaymentSuccessEmailToCustomer(orderCode);
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Cập nhật trạng thái thành công",
                    "orderCode", orderCode,
                    "status", payment.getStatus()
            ));
        } catch (Exception e) {
            System.err.println("Lỗi khi cập nhật trạng thái thanh toán: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "Lỗi server: " + e.getMessage()));
        }
    }

    @GetMapping("/loyalty-history/account/{accountId}")
    public ResponseEntity<?> getLoyaltyHistoryByAccount(@PathVariable Long accountId) {
        try {
            // Lấy danh sách vé đã thanh toán thành công
            List<Ticket> tickets = ticketRepository.findByAccountIdAndStatus(accountId, "PAID");
            if (tickets.isEmpty()) {
                return ResponseEntity.ok(Collections.emptyList());
            }

            // Chuyển đổi vé thành danh sách lịch sử điểm thưởng
            List<LoyaltyHistoryResponseDTO> loyaltyHistory = tickets.stream()
                    .map(ticket -> {
                        Payment payment = paymentRepository.findByOrderCode(ticket.getTransactionId());
                        if (payment == null || !"PAID".equalsIgnoreCase(payment.getStatus())) {
                            return null; // Bỏ qua nếu không có thanh toán hoặc thanh toán không thành công
                        }
                        int points = (int) Math.floor(payment.getAmount() / 1000.0);
                        String movieTitle = ticket.getShowtimes().getPeriod().getMovie().getTitle();
                        return new LoyaltyHistoryResponseDTO(movieTitle, points);
                    })
                    .filter(Objects::nonNull) // Loại bỏ các bản ghi null
                    .sorted((a, b) -> b.getMovieTitle().compareTo(a.getMovieTitle())) // Sắp xếp theo movieTitle (tùy chọn)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(loyaltyHistory);
        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Lỗi server: " + e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
}