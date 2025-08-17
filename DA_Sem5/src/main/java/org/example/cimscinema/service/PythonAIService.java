package org.example.cimscinema.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.cimscinema.dto.AiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class PythonAIService {
    private final RestTemplate restTemplate;
    private final String pythonBaseUrl = "http://localhost:8001/api/ai";

    // Sử dụng ObjectMapper để convert Map sang DTO
    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

    public AiResponse.TrainModel trainModel(Integer branchId, Integer movieId, String startDate, String endDate) {
        try {
            String url = buildUrl("/train-model", branchId, movieId, startDate, endDate);
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            return objectMapper.convertValue(response, AiResponse.TrainModel.class);
        } catch (Exception e) {
            log.error("Error calling train-model: {}", e.getMessage());
            throw new RuntimeException("AI Service unavailable");
        }
    }

    public AiResponse.RevenuePrediction predictRevenue(int periods, Integer branchId, Integer movieId) {
        try {
            String url = UriComponentsBuilder.fromHttpUrl(pythonBaseUrl + "/predict-revenue")
                    .queryParam("periods", periods)
                    .queryParamIfPresent("branch_id", Optional.ofNullable(branchId))
                    .queryParamIfPresent("movie_id", Optional.ofNullable(movieId))
                    .toUriString();
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            return objectMapper.convertValue(response, AiResponse.RevenuePrediction.class);
        } catch (Exception e) {
            log.error("Error calling predict-revenue: {}", e.getMessage());
            throw new RuntimeException("AI Prediction failed");
        }
    }

    public AiResponse.Report generateReport(Integer branchId, Integer movieId, String startDate, String endDate) {
        try {
            String url = buildUrl("/generate-report", branchId, movieId, startDate, endDate);
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            return objectMapper.convertValue(response, AiResponse.Report.class);
        } catch (Exception e) {
            log.error("Error calling generate-report: {}", e.getMessage());
            throw new RuntimeException("Report generation failed");
        }
    }

    public AiResponse.Suggestions getSuggestions(Integer branchId, Integer movieId, String startDate, String endDate) {
        try {
            String url = buildUrl("/get-suggestions", branchId, movieId, startDate, endDate);
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            return objectMapper.convertValue(response, AiResponse.Suggestions.class);
        } catch (Exception e) {
            log.error("Error calling get-suggestions: {}", e.getMessage());
            throw new RuntimeException("Failed to get suggestions");
        }
    }

    private String buildUrl(String endpoint, Integer branchId, Integer movieId, String startDate, String endDate) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(pythonBaseUrl + endpoint)
                .queryParamIfPresent("branch_id", Optional.ofNullable(branchId))
                .queryParamIfPresent("movie_id", Optional.ofNullable(movieId))
                .queryParamIfPresent("start_date", Optional.ofNullable(startDate))
                .queryParamIfPresent("end_date", Optional.ofNullable(endDate));

        return builder.toUriString();
    }
}
