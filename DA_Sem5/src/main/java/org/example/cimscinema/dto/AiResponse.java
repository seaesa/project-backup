package org.example.cimscinema.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
public class AiResponse {
    // DTO cho endpoint /train-model
    @Data
    public static class TrainModel {
        private String status;
        private ModelInfo modelInfo;
        private Decomposition decomposition;
        private List<Anomaly> anomalies;
    }

    // DTO cho endpoint /predict-revenue
    @Data
    public static class RevenuePrediction {
        private List<Double> predictions;
        private ConfidenceInterval confidenceIntervals;
        private List<LocalDate> dates;
    }

    // DTO cho endpoint /generate-report
    @Data
    public static class Report {
        private CurrentPeriod currentPeriod;
        private Comparison comparison;
        private TrendAnalysis trendAnalysis;
        private String textSummary;
    }

    // DTO cho endpoint /get-suggestions
    @Data
    public static class Suggestions {
        private List<Suggestion> suggestions;
    }

    // Các inner class phụ trợ
    @Data
    public static class ModelInfo {
        private String type;
        private Map<String, Object> params;
        private Double aic;
        private Double bic;
    }

    @Data
    public static class Decomposition {
        private List<Double> trend;
        private List<Double> seasonal;
        private List<Double> residual;
    }

    @Data
    public static class Anomaly {
        private Integer year;
        private Integer month;
        private Double revenue;
    }

    @Data
    public static class ConfidenceInterval {
        private List<Double> lower;
        private List<Double> upper;
    }

    @Data
    public static class CurrentPeriod {
        private String date;
        private Double revenue;
        private Integer tickets;
    }

    @Data
    public static class Comparison {
        private MonthlyComparison monthOverMonth;
        private YearlyComparison yearOverYear;
        private AverageComparison vsAverage;
    }

    @Data
    public static class MonthlyComparison {
        private Double changePercent;
        private String trend; // "up" or "down"
    }

    @Data
    public static class YearlyComparison {
        private Boolean available;
        private Double changePercent;
        private String trend;
        private Double previousYearRevenue;
    }

    @Data
    public static class AverageComparison {
        private Double differencePercent;
        private String status; // "above" or "below"
    }

    @Data
    public static class TrendAnalysis {
        private List<Double> trendComponent;
        private List<Double> seasonalComponent;
    }

    @Data
    public static class Suggestion {
        private String type; // "promotion", "expansion", "urgent", etc.
        private String message;
    }
}
