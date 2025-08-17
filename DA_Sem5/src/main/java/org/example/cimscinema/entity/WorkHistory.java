package org.example.cimscinema.entity;

import jakarta.persistence.*;
import org.example.cimscinema.entity.Account;

import java.time.LocalDateTime;

@Entity
@Table (name = "work_history")
public class WorkHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "AccountID", nullable = false)
    private Account account; // Người thao tác

    private String action;
    private String details;
    private LocalDateTime timestamp;

    @Column(name = "affected_account_id")
    private Long affectedAccountId; // ID của tài khoản bị ảnh hưởng (nếu có)

    // Getters và setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Account getAccount() {
        return account;
    }

    public void setAccount(Account account) {
        this.account = account;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public Long getAffectedAccountId() {
        return affectedAccountId;
    }

    public void setAffectedAccountId(Long affectedAccountId) {
        this.affectedAccountId = affectedAccountId;
    }
}