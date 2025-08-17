package org.example.cimscinema.controller;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.AiResponse;
import org.example.cimscinema.service.PythonAIService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIController {
    private final PythonAIService aiService;

    @GetMapping("/train-model")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AiResponse.TrainModel> trainModel(
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return ResponseEntity.ok(aiService.trainModel(
                branchId,
                movieId,
                startDate != null ? startDate.toString() : null,
                endDate != null ? endDate.toString() : null
        ));
    }

    @GetMapping("/predict-revenue")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AiResponse.RevenuePrediction> predictRevenue(
            @RequestParam(defaultValue = "12") int periods,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        return ResponseEntity.ok(aiService.predictRevenue(periods, branchId, movieId));
    }

    @GetMapping("/generate-report")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AiResponse.Report> generateReport(
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return ResponseEntity.ok(aiService.generateReport(
                branchId,
                movieId,
                startDate != null ? startDate.toString() : null,
                endDate != null ? endDate.toString() : null
        ));
    }

    @GetMapping("/get-suggestions")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AiResponse.Suggestions> getSuggestions(
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return ResponseEntity.ok(aiService.getSuggestions(
                branchId,
                movieId,
                startDate != null ? startDate.toString() : null,
                endDate != null ? endDate.toString() : null
        ));
    }
}
