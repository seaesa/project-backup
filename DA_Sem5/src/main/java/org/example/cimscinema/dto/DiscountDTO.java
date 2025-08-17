package org.example.cimscinema.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DiscountDTO {
    public String discountCode;
    public String description;
    public BigDecimal discountPercentage;
    public LocalDate startDate;
    public LocalDate endDate;
    public Boolean isActive;
    public Integer pointCost;
    public Integer usageLimit;

}
