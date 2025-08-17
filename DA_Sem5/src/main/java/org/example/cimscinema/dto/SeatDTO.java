package org.example.cimscinema.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatDTO {
    private Integer seatId;
    private Integer auditoriumId;
    private Integer typeId;
    private String typeName;
    private String seatNumber;
    private String seatRow;
    private Integer seatColumn;
    private Integer pairGroupId;
    private Boolean isAvailable;
}