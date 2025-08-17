package org.example.cimscinema.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Date;

@Data
@AllArgsConstructor
public class TicketConfirmationDTO {
    private Integer ticketId;
    private Long accountId;
    private String fullName;
    private String phoneNumber;
    private Integer showtimeId;
    private LocalDateTime showDateTime; // Thời gian chiếu
    private String movieTitle;    // Tên phim
    private String auditoriumName; // Tên phòng chiếu
    private Integer seatId;
    private String seatCode;      // Mã ghế
    private Integer comboId;
    private BigDecimal totalPrice;
    private String ticketCode;
    private String status;
    private String transactionId;
    private LocalDateTime createdAt;

}

