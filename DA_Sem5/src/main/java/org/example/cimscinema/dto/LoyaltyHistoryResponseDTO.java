package org.example.cimscinema.dto;

public class LoyaltyHistoryResponseDTO {
    private String movieTitle;
    private Integer points;

    public LoyaltyHistoryResponseDTO() {}

    public LoyaltyHistoryResponseDTO(String movieTitle, Integer points) {
        this.movieTitle = movieTitle;
        this.points = points;
    }

    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }
    public Integer getPoints() { return points; }
    public void setPoints(Integer points) { this.points = points; }
}