package org.example.cimscinema.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class WorkHistoryDTO {
    private Long id;
    private String action;
    private String details;
    private String date;
    private String time;

    public WorkHistoryDTO(Long id, String action, String details, LocalDateTime timestamp) {
        this.id = id;
        this.action = action;
        this.details = details;
        this.date = timestamp.toLocalDate().toString();
        this.time = timestamp.toLocalTime().toString();
    }
}