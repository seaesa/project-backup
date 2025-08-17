package org.example.cimscinema.controller;

import jakarta.validation.Valid;
import org.example.cimscinema.entity.ScreeningPeriod;
import org.example.cimscinema.repository.ScreeningPeriodRepository;
import org.example.cimscinema.service.ScreeningPeriodService;
import org.example.cimscinema.dto.ScreeningPeriodDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/screening-periods")
public class ScreeningPeriodController {
    private static final Logger logger = LoggerFactory.getLogger(ScreeningPeriodController.class);

    @Autowired
    private ScreeningPeriodService screeningPeriodService;

    @Autowired
    private ScreeningPeriodRepository screeningPeriodRepository;

    @GetMapping
    public ResponseEntity<List<ScreeningPeriodDTO>> getAllScreeningPeriods(@RequestParam(required = false) Integer branchId) {
        logger.info("Fetching screening periods with branchId: {}", branchId);
        List<ScreeningPeriodDTO> periods;
        if (branchId != null) {
            periods = screeningPeriodRepository.findByBranch_BranchId(branchId)
                    .stream()
                    .map(screeningPeriodService::mapToDTO)
                    .collect(Collectors.toList());
        } else {
            periods = screeningPeriodService.getAllScreeningPeriods();
        }
        logger.info("Fetched {} screening periods", periods.size());
        return new ResponseEntity<>(periods, HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<ScreeningPeriodDTO> createScreeningPeriod(@RequestBody ScreeningPeriod period) {
        ScreeningPeriodDTO dto = screeningPeriodService.createScreeningPeriod(period);
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ScreeningPeriodDTO> updateScreeningPeriod(@PathVariable Integer id, @RequestBody ScreeningPeriod period) {
        ScreeningPeriodDTO dto = screeningPeriodService.updateScreeningPeriod(id, period);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScreeningPeriod(@PathVariable Integer id) {
        logger.info("Attempting to delete screening period with ID: {}", id);
        if (screeningPeriodService.existsById(id)) {
            screeningPeriodService.deleteScreeningPeriod(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        logger.warn("Screening period with ID {} not found", id);
        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }
}