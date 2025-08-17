package org.example.cimscinema.service;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.MovieResponseDTO;
import org.example.cimscinema.entity.Movie;
import org.example.cimscinema.repository.MovieRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MovieService {
    private final MovieRepository movieRepository;
    private static final Logger logger = LoggerFactory.getLogger(MovieService.class);

    public Page<MovieResponseDTO> getAllMovies(int page, int size, String sortBy, String sortDir, String title, String status, String genre) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        if (title != null && title.trim().isEmpty()) title = null;
        if (status != null && status.isEmpty()) status = null;
        if (genre != null && genre.isEmpty()) genre = null;

        Page<Movie> moviePage = movieRepository.findByTitleAndStatusAndGenre(title, status, genre, pageable);
        return moviePage.map(this::convertToDTO);
    }

    public MovieResponseDTO getMovieDetails(Integer movieId) {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new RuntimeException("Phim không tồn tại"));
        return convertToDTO(movie);
    }

    public String getMovieTrailer(Integer movieId) {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new RuntimeException("Phim không tồn tại"));
        if (movie.getTrailerUrl() == null || movie.getTrailerUrl().isEmpty()) {
            throw new RuntimeException("Trailer không khả dụng cho phim này");
        }
        return movie.getTrailerUrl();
    }

    public void addMovie(MovieResponseDTO dto) {
        Movie movie = new Movie();
        updateEntityFromDTO(movie, dto);
        movieRepository.save(movie);
    }

    public void updateMovie(Integer id, MovieResponseDTO dto) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Phim không tồn tại"));
        updateEntityFromDTO(movie, dto);
        movieRepository.save(movie);
    }

    public void deleteMovie(Integer id) {
        if (!movieRepository.existsById(id)) {
            throw new RuntimeException("Phim không tồn tại");
        }
        movieRepository.deleteById(id);
    }

    public List<MovieResponseDTO> getMoviesByStatus(String status) {
        return movieRepository.findByStatus(status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<String> getAllGenres() {
        return movieRepository.findDistinctGenres();
    }

    public List<String> getAllStatuses() {
        return movieRepository.findDistinctStatuses();
    }

    private MovieResponseDTO convertToDTO(Movie movie) {
        MovieResponseDTO dto = new MovieResponseDTO();
        dto.setMovieId(movie.getMovieId());
        dto.setTitle(movie.getTitle());
        dto.setDescription(movie.getDescription());
        dto.setDuration(movie.getDuration());
        dto.setGenre(movie.getGenre());
        dto.setTrailerUrl(movie.getTrailerUrl());
        dto.setReleaseDate(movie.getReleaseDate());
        dto.setPosterUrl(movie.getPosterUrl());
        dto.setStatus(movie.getStatus());
        dto.setAgeRating(movie.getAgeRating());
        dto.setDirector(movie.getDirector());
        dto.setCast(movie.getCast());
        dto.setLanguage(movie.getLanguage());
        dto.setCountry(movie.getCountry());
        return dto;
    }

    private void updateEntityFromDTO(Movie movie, MovieResponseDTO dto) {
        movie.setTitle(dto.getTitle());
        movie.setDescription(dto.getDescription());
        movie.setDuration(dto.getDuration());
        movie.setGenre(dto.getGenre());
        movie.setTrailerUrl(dto.getTrailerUrl());
        movie.setReleaseDate(dto.getReleaseDate());
        movie.setPosterUrl(dto.getPosterUrl());
        movie.setStatus(dto.getStatus());
        movie.setAgeRating(dto.getAgeRating());
        movie.setDirector(dto.getDirector());
        movie.setCast(dto.getCast());
        movie.setLanguage(dto.getLanguage());
        movie.setCountry(dto.getCountry());
    }

    public List<MovieResponseDTO> getMoviesWithScreeningPeriodByBranch(Integer branchId) {
        List<Movie> movies = movieRepository.findMoviesWithScreeningPeriodByBranch(branchId);
        return movies.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
}