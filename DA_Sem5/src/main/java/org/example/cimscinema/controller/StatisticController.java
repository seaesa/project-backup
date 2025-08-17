package org.example.cimscinema.controller;

import org.example.cimscinema.dto.MovieResponseDTO;
import org.example.cimscinema.entity.Branch;
import org.example.cimscinema.service.BranchService;
import org.example.cimscinema.service.StatisticService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class StatisticController {

    private final StatisticService statisticService;
    private final BranchService branchService;

    @Autowired
    public StatisticController(StatisticService statisticService, BranchService branchService) {
        this.statisticService = statisticService;
        this.branchService = branchService;
    }

    @GetMapping("/ticket-sales-summary")
    public ResponseEntity<Map<String, Object>> getTicketSalesSummary() {
        return ResponseEntity.ok(statisticService.getTicketSalesSummary());
    }

    @GetMapping("/total-members")
    public ResponseEntity<Map<String, Object>> getTotalMembers() {
        return ResponseEntity.ok(statisticService.getTotalMembers());
    }

    @GetMapping("/top-members")
    public ResponseEntity<List<Map<String, Object>>> getTopMembers(@RequestParam(defaultValue = "100") int limit) {
        return ResponseEntity.ok(statisticService.getTopMembers(limit));
    }

    @GetMapping("/revenue-by-branch")
    public ResponseEntity<Map<String, Object>> getRevenueByBranch(
            @RequestParam int branchId,
            @RequestParam String startDate,
            @RequestParam String endDate) {

        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        return ResponseEntity.ok(statisticService.getRevenueByBranch(branchId, start, end));
    }

    @GetMapping("/total-revenue-chain")
    public ResponseEntity<Map<String, Object>> getTotalRevenueChain(
            @RequestParam String startDate,
            @RequestParam String endDate) {

        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        return ResponseEntity.ok(statisticService.getTotalRevenueChain(start, end));
    }

    // Các API khác giữ nguyên, chỉ gọi service tương ứng
    @GetMapping("/total-revenue-chain-monthly")
    public ResponseEntity<List<Map<String, Object>>> getTotalRevenueChainMonthly(
            @RequestParam Integer year,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        return ResponseEntity.ok(statisticService.getTotalRevenueChainMonthly(year, branchId, movieId));
    }

    @GetMapping("/total-revenue-chain-yearly")
    public ResponseEntity<List<Map<String, Object>>> getTotalRevenueChainYearly(
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        return ResponseEntity.ok(statisticService.getTotalRevenueChainYearly(branchId, movieId));
    }

    @GetMapping("/today-transactions")
    public ResponseEntity<List<Map<String, Object>>> getTodayTransactions(@RequestParam(required = false) Integer branchId) {
        return ResponseEntity.ok(statisticService.getTodayTransactions(branchId));
    }

    @GetMapping("/total-revenue-chain-daily-in-month")
    public ResponseEntity<List<Map<String, Object>>> getTotalRevenueChainDailyInMonth(
            @RequestParam Integer year,
            @RequestParam Integer month,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        return ResponseEntity.ok(statisticService.getTotalRevenueChainDailyInMonth(year, month, branchId, movieId));
    }

    @GetMapping("/revenue")
    public ResponseEntity<List<Map<String, Object>>> getRevenue(
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        return ResponseEntity.ok(statisticService.getRevenue(start, end, branchId, movieId));
    }

    @GetMapping("/movies-for-statistic")
    public ResponseEntity<List<MovieResponseDTO>> getMoviesForStatistic() {
        return ResponseEntity.ok(statisticService.getMoviesForStatistic());
    }

    @GetMapping("/today-revenue")
    public ResponseEntity<Map<String, Object>> getTodayRevenue(@RequestParam(required = false) Integer branchId) {
        Map<String, Object> result = statisticService.getTodayTicketSummary(branchId);
        return ResponseEntity.ok(result);
    }

    // API lấy tổng vé và doanh thu hôm nay (vé đã bán trong ngày)
    @GetMapping("/today-ticket-summary")
    public ResponseEntity<Map<String, Object>> getTodayTicketSummary(@RequestParam(required = false) Integer branchId) {
        Map<String, Object> result = statisticService.getTodayTicketSummary(branchId);
        return ResponseEntity.ok(result);
    }

    // API lấy doanh thu vé đã bán trong tháng theo phim và chi nhánh
    @GetMapping("/ticket-sales-by-movie-branch")
    public ResponseEntity<List<Map<String, Object>>> getTicketSalesByMovieBranch(
            @RequestParam Integer year,
            @RequestParam Integer month,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId
    ) {
        List<Map<String, Object>> data = statisticService.getTicketSalesByMovieBranch(year, month, branchId, movieId);
        return ResponseEntity.ok(data);
    }

    // API thống kê vé bán - theo ngày trong tháng
    @GetMapping("/ticket-sales-daily-in-month")
    public ResponseEntity<List<Map<String, Object>>> getTicketSalesDailyInMonth(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        List<Map<String, Object>> result = statisticService.getTicketSalesDailyInMonth(year, month, branchId, movieId);
        return ResponseEntity.ok(result);
    }

    // API thống kê vé bán - theo tháng trong năm
    @GetMapping("/ticket-sales-monthly-in-year")
    public ResponseEntity<List<Map<String, Object>>> getTicketSalesMonthlyInYear(
            @RequestParam int year,
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        List<Map<String, Object>> result = statisticService.getTicketSalesMonthlyInYear(year, branchId, movieId);
        return ResponseEntity.ok(result);
    }

    // API thống kê vé bán - theo 4 năm gần nhất
    @GetMapping("/ticket-sales-yearly")
    public ResponseEntity<List<Map<String, Object>>> getTicketSalesYearly(
            @RequestParam(required = false) Integer branchId,
            @RequestParam(required = false) Integer movieId) {

        List<Map<String, Object>> result = statisticService.getTicketSalesYearly(branchId, movieId);
        return ResponseEntity.ok(result);
    }
// Lịch sử vé hôm nay
@GetMapping("/today-ticket-transactions")
public ResponseEntity<List<Map<String, Object>>> getTodayTicketTransactions(@RequestParam(required = false) Integer branchId) {
    List<Map<String, Object>> result = statisticService.getTodayTicketTransactions(branchId);
    return ResponseEntity.ok(result);
}
}
