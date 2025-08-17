package org.example.cimscinema.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AccountUpdateDTO {
    @NotNull(message = "Vai trò không được để trống")
    private String role;

    @NotNull(message = "Chi nhánh không được để trống")
    private Long branchId;
}
