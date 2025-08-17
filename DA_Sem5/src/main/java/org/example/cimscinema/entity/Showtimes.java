package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "Showtimes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Showtimes {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ShowtimeID")
    private Integer showtimeID;

    @ManyToOne
    @JoinColumn(name = "PeriodID", referencedColumnName = "PeriodID", nullable = false)
    private ScreeningPeriod period;

    @ManyToOne
    @JoinColumn(name = "AuditoriumID", referencedColumnName = "AuditoriumID", nullable = false)
    private Auditorium auditorium;

    @Column(name = "ShowDateTime", nullable = false)
    private LocalDateTime showDateTime;

    @Column(name = "Status", nullable = false)
    private String status;

    @Column(name = "EndTime")
    private LocalDateTime endTime;
}