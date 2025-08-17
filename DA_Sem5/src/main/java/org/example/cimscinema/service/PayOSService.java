package org.example.cimscinema.service;

import org.example.cimscinema.dto.PaymentRequestDTO;
import org.example.cimscinema.dto.PaymentResponseDTO;
import org.example.cimscinema.entity.*;
import org.example.cimscinema.repository.*;
import org.example.cimscinema.util.QRCodeUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.payos.PayOS;
import vn.payos.type.CheckoutResponseData;
import vn.payos.type.ItemData;
import vn.payos.type.PaymentData;

import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class PayOSService {

    private PayOS payOS;

    @Value("${payos.client-id}")
    private String clientId;

    @Value("${payos.api-key}")
    private String apiKey;

    @Value("${payos.checksum-key}")
    private String checksumKey;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private ShowtimesRepository showtimesRepository;

    @Autowired
    private MembershipRepository membershipRepository;

    @Autowired
    private MembershipService membershipService;

    @Autowired
    private BookedSeatRepository bookedSeatRepository;

    @PostConstruct
    public void init() {
        try {
            this.payOS = new PayOS(clientId, apiKey, checksumKey);
            System.out.println("Khởi tạo PayOS SDK thành công");
        } catch (Exception e) {
            System.err.println("Khởi tạo PayOS SDK thất bại: " + e.getMessage());
            throw new IllegalStateException("Khởi tạo PayOS SDK thất bại: " + e.getMessage(), e);
        }
    }

    @Transactional
    public PaymentResponseDTO createPaymentLink(PaymentRequestDTO request) {
        try {
            System.out.println("Nhận yêu cầu tạo link thanh toán: " + request);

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
            if (request.getAccountId() == null) {
                throw new IllegalArgumentException("accountId không hợp lệ");
            }

            if (paymentRepository.findByOrderCode(request.getOrderCode()) != null) {
                throw new IllegalArgumentException("orderCode đã tồn tại: " + request.getOrderCode());
            }

            List<ItemData> items = new ArrayList<>();
            int ticketCount = request.getTicketIds().size();
            int totalItemCount = ticketCount;
            if (request.getComboName() != null && request.getComboPrice() != null) {
                totalItemCount++;
            }

            long itemPrice = request.getAmount() / totalItemCount;

            for (int i = 0; i < ticketCount; i++) {
                items.add(ItemData.builder()
                        .name("Vé phim " + (i + 1))
                        .quantity(1)
                        .price((int) itemPrice)
                        .build());
            }

            if (request.getComboName() != null && request.getComboPrice() != null) {
                items.add(ItemData.builder()
                        .name("Combo: " + request.getComboName())
                        .quantity(1)
                        .price((int) itemPrice)
                        .build());
            }

            PaymentData paymentData = PaymentData.builder()
                    .orderCode(Long.parseLong(request.getOrderCode()))
                    .amount(Math.toIntExact(request.getAmount()))
                    .description(request.getDescription())
                    .returnUrl(request.getReturnUrl())
                    .cancelUrl(request.getCancelUrl())
                    .items(items)
                    .build();

            System.out.println("Gửi PaymentData tới PayOS: " + paymentData);

            CheckoutResponseData responseData = payOS.createPaymentLink(paymentData);
            String checkoutUrl = responseData.getCheckoutUrl();

            Payment payment = new Payment();
            payment.setOrderCode(request.getOrderCode());
            payment.setAmount(request.getAmount());
            payment.setDescription(request.getDescription());
            payment.setStatus("PENDING");
            payment.setCheckoutUrl(checkoutUrl);
            payment.setTicketId(request.getTicketIds().get(0));
            payment.setCreatedAt(LocalDateTime.now());
            payment.setUpdatedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            PaymentResponseDTO response = new PaymentResponseDTO();
            response.setCode("00");
            PaymentResponseDTO.PaymentData data = new PaymentResponseDTO.PaymentData();
            data.setCheckoutUrl(checkoutUrl);
            response.setData(data);
            response.setDesc("Tạo link thanh toán thành công");
            System.out.println("Phản hồi thanh toán: " + response);
            return response;

        } catch (IllegalArgumentException e) {
            System.err.println("Lỗi yêu cầu thanh toán: " + e.getMessage());
            throw e;
        } catch (Exception e) {
            System.err.println("Lỗi khi tạo link thanh toán: " + e.getMessage());
            throw new RuntimeException("Lỗi server khi tạo link thanh toán: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void updatePaymentStatus(String orderCode, String status) {
        Payment payment = paymentRepository.findByOrderCode(orderCode);
        if (payment == null) {
            throw new IllegalStateException("Không tìm thấy thanh toán với orderCode: " + orderCode);
        }

        paymentRepository.updateStatusByOrderCode(orderCode, status);
        System.out.println("Đã cập nhật Payment status -> " + status);

        if ("SUCCESS".equalsIgnoreCase(status)) {
            List<Ticket> tickets = ticketRepository.findByTransactionId(orderCode);
            if (tickets.isEmpty()) {
                throw new IllegalStateException("Không tìm thấy vé cho orderCode: " + orderCode);
            }

            Long accountId = tickets.get(0).getAccountId();
            Long amount = payment.getAmount();

            Optional<Membership> membershipOpt = membershipService.getMembershipByAccountId(accountId)
                    .map(dto -> membershipRepository.findById(dto.getMembershipId()).orElse(null));
            if (membershipOpt.isPresent()) {
                Membership membership = membershipOpt.get();
                int currentPoints = membership.getLoyaltyPoints() != null ? membership.getLoyaltyPoints() : 0;
                int pointsToAdd = (int) Math.floor(amount / 1000.0);
                int newPoints = currentPoints + pointsToAdd;

                membershipService.updateLoyaltyPoints(membership.getMembershipId(), newPoints);
                System.out.println("Updated loyalty points for membershipId: " + membership.getMembershipId() +
                        ", added: " + pointsToAdd + ", new total: " + newPoints);
            }

            for (Ticket ticket : tickets) {
                ticket.setStatus("PAID");
                ticketRepository.save(ticket);
                System.out.println("Đã cập nhật Ticket status -> PAID cho ticketId: " + ticket.getTicketId());

                Integer seatId = ticket.getSeatId();
                if (seatId != null) {
                    BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(seatId, ticket.getShowtimeId())
                            .orElseThrow(() -> new IllegalStateException("Không tìm thấy BookedSeat với seatId: " + seatId));
                    if (bookedSeat.getIsAvailable()) {
                        bookedSeat.setIsAvailable(false);
                        bookedSeatRepository.save(bookedSeat);
                        System.out.println("Đã cập nhật ghế [" + seatId + "] -> isAvailable = false trong BookedSeat");
                    } else {
                        throw new IllegalStateException("Ghế đã được đặt: " + seatId);
                    }
                }
            }

            sendPaymentSuccessEmailToCustomer(orderCode);
        }
    }
    @Transactional
    public void cancelPayment(String orderCode) {
        Payment payment = paymentRepository.findByOrderCode(orderCode);
        if (payment == null) {
            throw new IllegalStateException("Không tìm thấy thanh toán cho orderCode: " + orderCode);
        }
        paymentRepository.updateStatusByOrderCode(orderCode, "CANCELLED");
        System.out.println("Cancelled payment for orderCode: " + orderCode);
    }
    public void sendPaymentSuccessEmailToCustomer(String orderCode) {
        try {
            Payment payment = paymentRepository.findByOrderCode(orderCode);
            if (payment == null) throw new IllegalStateException("Không tìm thấy thanh toán với orderCode: " + orderCode);

            List<Ticket> tickets = ticketRepository.findByTransactionId(orderCode);
            if (tickets.isEmpty()) throw new IllegalStateException("Không tìm thấy vé cho orderCode: " + orderCode);

            // Thông tin chung từ 1 vé
            Ticket ticket = tickets.get(0);
            Integer showtimesId = ticket.getShowtimeId();
            Showtimes showtime = showtimesRepository.findById(showtimesId)
                    .orElseThrow(() -> new IllegalStateException("Không tìm thấy suất chiếu với id: " + showtimesId));

            String movieTitle = showtime.getPeriod().getMovie().getTitle();
            String branchName = showtime.getAuditorium().getBranch().getName();
            String auditoriumName = showtime.getAuditorium().getName();
            String showDateTime = showtime.getShowDateTime().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"));

            // Danh sách ghế
            List<String> seatNumbers = new ArrayList<>();
            for (Ticket t : tickets) {
                Seat seat = seatRepository.findById(t.getSeatId())
                        .orElseThrow(() -> new IllegalStateException("Không tìm thấy ghế với id: " + t.getSeatId()));
                seatNumbers.add(seat.getSeatNumber());
            }
            String joinedSeats = String.join(", ", seatNumbers);

            // QR code
            String qrContent = orderCode;
            byte[] qrImage = QRCodeUtil.generateQRCodeImage(qrContent, 300, 300);

            // Email người dùng
            Long accountId = ticket.getAccountId();
            String userEmail = accountRepository.findById(accountId)
                    .map(Account::getEmail)
                    .orElseThrow(() -> new IllegalStateException("Không tìm thấy email cho tài khoản id: " + accountId));

            // Tổng tiền
            Long totalAmount = payment.getAmount();

            // Gửi email
            emailService.sendPaymentSuccessEmail(userEmail, orderCode, qrImage, movieTitle, joinedSeats,
                    auditoriumName, branchName, showDateTime, totalAmount);
            System.out.println("Đã gửi email xác nhận thanh toán thành công đến: " + userEmail);
        } catch (Exception e) {
            System.err.println("Lỗi khi gửi email xác nhận thanh toán: " + e.getMessage());
            e.printStackTrace();
        }
    }
}