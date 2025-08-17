package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "TicketHistory")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TicketHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long historyId;

    @ManyToOne
    @JoinColumn(name = "ticketId", nullable = false)
    private Ticket ticket;

    @Column(name = "oldStatus")
    private String oldStatus;

    @Column(name = "newStatus", nullable = false)
    private String newStatus;

    @ManyToOne
    @JoinColumn(name = "changedBy", nullable = false)
    private Account changedBy;

    @Column(name = "changedAt")
    private LocalDateTime changedAt = LocalDateTime.now();

    private String note;
}
