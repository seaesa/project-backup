package org.example.cimscinema.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Ticket")
public class Ticket {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TicketID")
    private Integer ticketId;

    @Column(name = "AccountID", nullable = false)
    private Long accountId;

    @Column(name = "ShowtimeID", nullable = false)
    private Integer showtimeId;

    @Column(name = "SeatID", nullable = false)
    private Integer seatId;

    @Column(name = "ComboID")
    private Integer comboId;

    @Column(name = "TotalPrice", nullable = false)
    private BigDecimal totalPrice;

    @Column(name = "TicketCode", nullable = false, length = 36)
    private String ticketCode;

    @Column(name = "Status", nullable = false)
    private String status = "Pending";

    @Column(name = "TransactionID")
    private String transactionId;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "RedeemedID")
    private Long redeemedId;

    @ManyToOne
    @JoinColumn(name = "ShowtimeID", insertable = false, updatable = false)
    private Showtimes showtimes;

    @ManyToOne
    @JoinColumn(name = "SeatID", insertable = false, updatable = false)
    private Seat seat;

    @ManyToOne
    @JoinColumn(name = "AccountID", referencedColumnName = "AccountID", insertable = false, updatable = false)
    private Account account;

    @Override
    public String toString() {
        return "Ticket{" +
                "ticketId=" + ticketId +
                ", accountId=" + accountId +
                ", showtimeId=" + showtimeId +
                ", seatId=" + seatId +
                ", comboId=" + comboId +
                ", totalPrice=" + totalPrice +
                ", ticketCode='" + ticketCode + '\'' +
                ", status='" + status + '\'' +
                ", transactionId='" + transactionId + '\'' +
                ", createdAt=" + createdAt + '\'' +
                ", redeemedId=" + redeemedId +
                '}';
    }
}