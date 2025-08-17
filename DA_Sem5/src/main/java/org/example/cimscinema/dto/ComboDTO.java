package org.example.cimscinema.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
public class ComboDTO {
    private Integer comboId;
    private String name;
    private BigDecimal price;
    private String description;
    private String status;
    private Integer branchId;
    private String image; // Thêm trường image
}