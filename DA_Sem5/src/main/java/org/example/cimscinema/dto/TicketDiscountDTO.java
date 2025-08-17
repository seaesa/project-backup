package org.example.cimscinema.dto;

import lombok.Data;

@Data
public class TicketDiscountDTO {
    private Long ticketId;
    private Long discountId;
    private Double discountAmount;
}
