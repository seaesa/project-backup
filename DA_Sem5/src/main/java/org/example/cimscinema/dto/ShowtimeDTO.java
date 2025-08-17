package org.example.cimscinema.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ShowtimeDTO {
    private Integer showtimeId;

    private Integer periodId;

    private Integer movieId;
    private Integer branchId;

    private String movieTitle;
    private String branchName;

    private Integer auditoriumId;
    private String auditoriumName;

    private LocalDateTime showDateTime;
    private String status;

    private LocalDateTime endTime;

}