package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "Seat")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Seat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SeatID")
    private Integer seatId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "AuditoriumID", nullable = false)
    private Auditorium auditorium;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "TypeID", nullable = false)
    private SeatType seatType;

    @Column(name = "SeatNumber", nullable = false, length = 10)
    private String seatNumber;

    @Column(name = "SeatRow", length = 5)
    private String seatRow;

    @Column(name = "SeatColumn")
    private Integer seatColumn;

    @Column(name = "PairGroupId")
    private Integer pairGroupId;

    @Column(name = "IsAvailable", nullable = false)
    private Boolean isAvailable;
}