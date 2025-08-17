package org.example.cimscinema.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuditoriumDTO {
    private Integer auditoriumId;
    private Long branchId;
    private String branchName;
    private String name;
    private Integer capacity;
    private String equipment;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
