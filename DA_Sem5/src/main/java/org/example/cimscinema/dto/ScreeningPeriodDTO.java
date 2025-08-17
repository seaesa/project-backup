package org.example.cimscinema.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ScreeningPeriodDTO {
    private Integer periodId;
    private Integer movieId;
    private String movieTitle;
    private Long branchId;
    private String branchName;
    private LocalDate startDate;
    private LocalDate endDate;
}
