package org.example.cimscinema.service;

import org.example.cimscinema.dto.MovieResponseDTO;
import org.example.cimscinema.entity.Movie;
import org.example.cimscinema.repository.StatisticRepository;
import org.springframework.stereotype.Service;

import java.sql.Date;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StatisticService {

    private final StatisticRepository statisticRepository;

    public StatisticService(StatisticRepository statisticRepository) {
        this.statisticRepository = statisticRepository;
    }

    public Map<String, Object> getTicketSalesSummary() {
        return statisticRepository.getTicketSalesSummary();
    }

    public Map<String, Object> getTotalMembers() {
        return statisticRepository.getTotalMembers();
    }

    public List<Map<String, Object>> getTopMembers(int topN) {
        return statisticRepository.getTopMembers(topN);
    }

    public Map<String, Object> getRevenueByBranch(int branchId, LocalDate startDate, LocalDate endDate) {
        return statisticRepository.getRevenueByBranch(branchId, Date.valueOf(startDate), Date.valueOf(endDate));
    }

    public Map<String, Object> getTotalRevenueChain(LocalDate startDate, LocalDate endDate) {
        return statisticRepository.getTotalRevenueChain(Date.valueOf(startDate), Date.valueOf(endDate));
    }

    public List<Map<String, Object>> getTotalRevenueChainMonthly(Integer year, Integer branchId, Integer movieId) {
        return statisticRepository.getTotalRevenueChainMonthly(year, branchId, movieId);
    }

    // Tính startYear và currentYear cho yearly query
    public List<Map<String, Object>> getTotalRevenueChainYearly(Integer branchId, Integer movieId) {
        int currentYear = LocalDate.now().getYear();
        int startYear = currentYear - 3;
        return statisticRepository.getTotalRevenueChainYearly(startYear, currentYear, branchId, movieId);
    }

    // Giao dịch trong ngày
    public List<Map<String, Object>> getTodayTransactions(Integer branchId) {
        return statisticRepository.getTodayTransactions(branchId);
    }

    public List<Map<String, Object>> getTotalRevenueChainDailyInMonth(int year, int month, Integer branchId, Integer movieId) {
        return statisticRepository.getTotalRevenueChainDailyInMonth(year, month, branchId, movieId);
    }

    public List<Map<String, Object>> getRevenue(LocalDate startDate, LocalDate endDate, Integer branchId, Integer movieId) {
        return statisticRepository.getRevenue(Date.valueOf(startDate), Date.valueOf(endDate), branchId, movieId);
    }

    public List<MovieResponseDTO> getMoviesForStatistic() {
        List<Movie> movies = statisticRepository.findAll();
        return movies.stream()
                .map(m -> {
                    var dto = new MovieResponseDTO();
                    dto.setMovieId(m.getMovieId());
                    dto.setTitle(m.getTitle());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    // Doanh thu hôm nay
    public Map<String, Object> getTodayRevenue(Integer branchId) {
        return statisticRepository.getTodayRevenue(branchId);
    }

    public Map<String, Object> getTodayTicketSummary(Integer branchId) {
        return statisticRepository.getTodayTicketSummary(branchId);
    }

    public List<Map<String, Object>> getTicketSalesByMovieBranch(Integer year, Integer month, Integer branchId, Integer movieId) {
        return statisticRepository.getTicketSalesByMovieBranch(year, month, branchId, movieId);
    }

    public List<Map<String, Object>> getTicketSalesDailyInMonth(int year, int month, Integer branchId, Integer movieId) {
        return statisticRepository.getTicketSalesDailyInMonth(year, month, branchId, movieId);
    }

    public List<Map<String, Object>> getTicketSalesMonthlyInYear(int year, Integer branchId, Integer movieId) {
        return statisticRepository.getTicketSalesMonthlyInYear(year, branchId, movieId);
    }

    public List<Map<String, Object>> getTicketSalesYearly(Integer branchId, Integer movieId) {
        int currentYear = LocalDate.now().getYear();
        int startYear = currentYear - 3;
        return statisticRepository.getTicketSalesYearly(startYear, currentYear, branchId, movieId);
    }

    public List<Map<String, Object>> getTodayTicketTransactions(Integer branchId) {
        return statisticRepository.getTodayDetailedTicketTransactions(branchId);
    }
}
