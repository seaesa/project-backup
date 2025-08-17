package org.example.cimscinema.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@AllArgsConstructor
@Data
public class AccountViewDTO {
    private Long accountId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String roleName;
    private String branchName;
    private Boolean active;
}
