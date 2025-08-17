package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "news")
public class News {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "NewsID")
    private Long id;

    @Column(nullable = false, columnDefinition = "NVARCHAR(255)")
    private String title;

    @Column(nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String content;

    @Column(nullable = false)
    private String category; // news, promotion, event

    private String imageUrl;

    @Column(nullable = false)
    private LocalDate publishDate;

    @Column(nullable = false)
    private Integer views = 0;

    private Long createdBy;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private Boolean featured = false;

    private Boolean active = true;


    // Constructor
    public News() {
        this.createdAt = LocalDateTime.now();
        this.views = 0;
        this.featured = false;
        this.active = true;
    }
}
