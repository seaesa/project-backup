
package org.example.cimscinema.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.MovieResponseDTO;
import org.example.cimscinema.service.MovieService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class MovieController {
    private final MovieService movieService;

    // Lấy danh sách phim (phân trang)
    @GetMapping
    public ResponseEntity<Page<MovieResponseDTO>> getAllMovies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size,
            @RequestParam(defaultValue = "title") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String genre) {
        Page<MovieResponseDTO> movies = movieService.getAllMovies(page, size, sortBy, sortDir, title, status, genre);
        return ResponseEntity.ok(movies);
    }

    // Lấy chi tiết phim
    @GetMapping("/{id}")
    public ResponseEntity<?> getMovieDetails(@PathVariable Integer id) {
        try {
            MovieResponseDTO movie = movieService.getMovieDetails(id);
            return ResponseEntity.ok(movie);
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("error", "Không tìm thấy phim với ID: " + id));
        }
    }

    // Lấy trailer phim
    @GetMapping("/{id}/trailer")
    public ResponseEntity<?> getMovieTrailer(@PathVariable Integer id) {
        try {
            String trailerUrl = movieService.getMovieTrailer(id);
            return ResponseEntity.ok(Map.of("trailerUrl", trailerUrl));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("error", "Không tìm thấy trailer cho phim với ID: " + id));
        }
    }

    // Thêm phim mới
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createMovie(@Valid @RequestBody MovieResponseDTO movieDTO) {
        try {
            movieService.addMovie(movieDTO);
            MovieResponseDTO responseDTO = new MovieResponseDTO();
            responseDTO.setTitle(movieDTO.getTitle());
            responseDTO.setDescription(movieDTO.getDescription());
            responseDTO.setDuration(movieDTO.getDuration());
            responseDTO.setGenre(movieDTO.getGenre());
            responseDTO.setTrailerUrl(movieDTO.getTrailerUrl());
            responseDTO.setReleaseDate(movieDTO.getReleaseDate());
            responseDTO.setPosterUrl(movieDTO.getPosterUrl());
            responseDTO.setStatus(movieDTO.getStatus());
            responseDTO.setAgeRating(movieDTO.getAgeRating());
            responseDTO.setDirector(movieDTO.getDirector());
            responseDTO.setCast(movieDTO.getCast());
            responseDTO.setLanguage(movieDTO.getLanguage());
            responseDTO.setCountry(movieDTO.getCountry());
            return ResponseEntity.ok(responseDTO);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Thêm phim thất bại: " + e.getMessage()));
        }
    }

    // Cập nhật phim
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateMovie(@PathVariable Integer id, @Valid @RequestBody MovieResponseDTO movieDTO) {
        try {
            movieService.updateMovie(id, movieDTO);
            movieDTO.setMovieId(id);
            return ResponseEntity.ok(movieDTO);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Cập nhật phim thất bại: " + e.getMessage()));
        }
    }

    // Xóa phim
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteMovie(@PathVariable Integer id) {
        try {
            movieService.deleteMovie(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Xóa phim thất bại: " + e.getMessage()));
        }
    }

    // Lấy danh sách thể loại
    @GetMapping("/genres")
    public ResponseEntity<List<String>> getAllGenres() {
        List<String> genres = movieService.getAllGenres();
        return ResponseEntity.ok(genres);
    }

    // Lấy danh sách trạng thái
    @GetMapping("/statuses")
    public ResponseEntity<List<String>> getAllStatuses() {
        List<String> statuses = movieService.getAllStatuses();
        return ResponseEntity.ok(statuses);
    }

    // Xử lý lỗi validation
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }

    @GetMapping("/with-screening-periods")
    public ResponseEntity<List<MovieResponseDTO>> getMoviesWithScreeningPeriods(@RequestParam Integer branchId) {
        List<MovieResponseDTO> movies = movieService.getMoviesWithScreeningPeriodByBranch(branchId);
        return ResponseEntity.ok(movies);
    }
}
