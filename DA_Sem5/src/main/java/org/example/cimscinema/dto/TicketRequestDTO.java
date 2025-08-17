package org.example.cimscinema.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TicketRequestDTO {
    private Long accountId;
    private Integer showtimeId;
    private Integer seatId;
    private Integer comboId;
    private BigDecimal basePrice;
    private String ticketCode;
    private Long discountId;
    private Long redeemedId;

    @Override
    public String toString() {
        return "TicketRequestDTO{" +
                "accountId=" + accountId +
                ", showtimeId=" + showtimeId +
                ", seatId=" + seatId +
                ", comboId=" + comboId +
                ", basePrice=" + basePrice +
                ", ticketCode='" + ticketCode + '\'' +
                ", discountId=" + discountId +
                ", redeemedId=" + redeemedId +
                '}';
    }
}