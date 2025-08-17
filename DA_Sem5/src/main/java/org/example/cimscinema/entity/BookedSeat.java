package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "BookedSeat")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookedSeat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BookedSeatID")
    private Integer bookedSeatId;

    @Column(name = "SeatID", nullable = false)
    private Integer seatId;

    @Column(name = "ShowtimeID", nullable = false)
    private Integer showtimeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "AuditoriumID", nullable = false)
    private Auditorium auditorium;

    @Column(name = "MovieID", nullable = false)
    private Integer movieId;

    @Column(name = "IsAvailable", nullable = false)
    private Boolean isAvailable;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}