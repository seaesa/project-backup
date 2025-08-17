package org.example.cimscinema.controller;

import org.example.cimscinema.dto.AuditoriumDTO;
import org.example.cimscinema.entity.Auditorium;
import org.example.cimscinema.service.AuditoriumService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/auditoriums")
public class AuditoriumController {
    @Autowired
    private AuditoriumService auditoriumService;

    @GetMapping
    public ResponseEntity<List<AuditoriumDTO>> getAllAuditoriums(@RequestParam(value = "status", required = false) String status) {
        try {
            List<AuditoriumDTO> auditoriums;
            if (status != null) {
                auditoriums = auditoriumService.getAuditoriumsByStatus(status);
            } else {
                auditoriums = auditoriumService.getAllAuditoriums();
            }
            return new ResponseEntity<>(auditoriums, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditoriumDTO> getAuditoriumById(@PathVariable Integer id) {
        try {
            Optional<AuditoriumDTO> auditorium = auditoriumService.getAuditoriumById(id);
            return auditorium.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                    .orElseGet(() -> new ResponseEntity<>(null, HttpStatus.NOT_FOUND));
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping
    public ResponseEntity<AuditoriumDTO> createAuditorium(@RequestBody Auditorium auditorium) {
        try {
            AuditoriumDTO created = auditoriumService.createAuditorium(auditorium);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<AuditoriumDTO> updateAuditorium(@PathVariable Integer id, @RequestBody Auditorium auditorium) {
        try {
            AuditoriumDTO updated = auditoriumService.updateAuditorium(id, auditorium);
            return updated != null
                    ? new ResponseEntity<>(updated, HttpStatus.OK)
                    : new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteAuditorium(@PathVariable Integer id) {
        try {
            auditoriumService.deleteAuditorium(id);
            return new ResponseEntity<>("Phòng chiếu đã được xóa", HttpStatus.OK);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>("Lỗi khi xóa phòng chiếu", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/by-branch/{branchId}")
    public ResponseEntity<List<AuditoriumDTO>> getAuditoriumsByBranchId(@PathVariable Long branchId) {
        try {
            List<AuditoriumDTO> auditoriums = auditoriumService.getAuditoriumsByBranchId(branchId);
            return new ResponseEntity<>(auditoriums, HttpStatus.OK);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/statuses")
    public ResponseEntity<List<String>> getAllDistinctStatuses() {
        try {
            List<String> statuses = auditoriumService.getAllDistinctStatuses();
            return new ResponseEntity<>(statuses, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
