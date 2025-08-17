package org.example.cimscinema.controller;

import org.example.cimscinema.dto.ShowtimeDTO;
import org.example.cimscinema.service.ShowtimesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimesController {
    @Autowired
    private ShowtimesService showtimesService;

    @GetMapping
    public ResponseEntity<List<ShowtimeDTO>> getAllShowtimes(@RequestParam(required = false) Integer movieId,
                                                             @RequestParam(required = false) Integer branchId) {
        if (movieId != null && branchId != null) {
            return ResponseEntity.ok(showtimesService.getShowtimesByMovieAndBranch(movieId, branchId));
        }
        return ResponseEntity.ok(showtimesService.getAllShowtimes());
    }

    @PostMapping
    public ResponseEntity<ShowtimeDTO> createShowtimes(@RequestBody ShowtimeDTO dto) {
        return ResponseEntity.ok(showtimesService.createShowtimes(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShowtimeDTO> updateShowtimes(@PathVariable Integer id,
                                                       @RequestBody ShowtimeDTO dto) {
        return ResponseEntity.ok(showtimesService.updateShowtimes(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteShowtimes(@PathVariable Integer id) {
        showtimesService.deleteShowtimes(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/active")
    public ResponseEntity<List<ShowtimeDTO>> getActiveShowtimes(@RequestParam(required = false) Integer movieId,
                                                                @RequestParam(required = false) Integer branchId) {
        if (movieId != null && branchId != null) {
            return ResponseEntity.ok(showtimesService.getActiveShowtimesByMovieAndBranch(movieId, branchId));
        }
        return ResponseEntity.ok(showtimesService.getActiveShowtimes());
    }
}
