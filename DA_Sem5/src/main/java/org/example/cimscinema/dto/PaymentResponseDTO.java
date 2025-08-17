package org.example.cimscinema.dto;

import lombok.Data;

@Data
public class PaymentResponseDTO {
    private String code;
    private PaymentData data;
    private String desc;

    @Data
    public static class PaymentData {
        private String checkoutUrl;
    }
}