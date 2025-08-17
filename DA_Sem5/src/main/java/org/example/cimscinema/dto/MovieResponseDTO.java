package org.example.cimscinema.dto;

import lombok.Data;

@Data
public class MovieResponseDTO {
    private Integer movieId;
    private String title;
    private String description;
    private Integer duration;
    private String genre;
    private String trailerUrl;
    private String releaseDate;
    private String posterUrl;
    private String status;
    private String ageRating;
    private String director;
    private String cast;
    private String language;
    private String country;
}