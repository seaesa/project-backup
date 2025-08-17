package org.example.cimscinema.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class MemberDiscountCodeDTO {
    private Long redeemedId;
    private Long discountId;
    private String discountCode;
    private BigDecimal discountPercentage;
    private boolean isUsed;
}