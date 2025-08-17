package org.example.cimscinema.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PaymentRequestDTO {
    private String orderCode;
    private Long amount;
    private String description;
    private String returnUrl;
    private String cancelUrl;
    private List<Integer> ticketIds;
    private String comboName;
    private BigDecimal comboPrice;
    private Long accountId;
}