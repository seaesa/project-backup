
package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "Movie")
@Data
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer movieId;

    @Column(nullable = false)
    private String title;

    private String description;

    private Integer duration;

    private String genre;

    @Column(name = "TrailerURL")
    private String trailerUrl;

    private String releaseDate;

    @Column(name = "PosterURL")
    private String posterUrl;

    @Column(nullable = false, columnDefinition = "NVARCHAR(50) DEFAULT N'Chưa chiếu'")
    private String status = "Chưa chiếu";

    @Column(name = "AgeRating")
    private String ageRating;

    @Column(name = "Director")
    private String director;

    @Column(name = "Cast")
    private String cast;

    @Column(name = "Language")
    private String language;

    @Column(name = "Country")
    private String country;
}
