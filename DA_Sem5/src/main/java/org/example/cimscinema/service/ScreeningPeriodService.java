package org.example.cimscinema.service;

import org.example.cimscinema.entity.ScreeningPeriod;
import org.example.cimscinema.repository.BranchRepository;
import org.example.cimscinema.repository.ScreeningPeriodRepository;
import org.example.cimscinema.dto.ScreeningPeriodDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ScreeningPeriodService {
    private static final Logger logger = LoggerFactory.getLogger(ScreeningPeriodService.class);

    @Autowired
    private ScreeningPeriodRepository screeningPeriodRepository;

    public List<ScreeningPeriodDTO> getAllScreeningPeriods() {
        List<ScreeningPeriodDTO> periods = screeningPeriodRepository.findAllWithMovieAndBranchNames();
        logger.info("Retrieved {} screening periods from database", periods.size());
        return periods;
    }

    public ScreeningPeriodDTO createScreeningPeriod(ScreeningPeriod period) {
        if (period.getStartDate().isAfter(period.getEndDate())) {
            logger.error("Invalid screening period: startDate {} is after endDate {}", period.getStartDate(), period.getEndDate());
            throw new IllegalArgumentException("Start date must be before or equal to end date");
        }
        if (period.getBranch() == null || period.getMovie() == null) {
            logger.error("Branch or Movie is null for screening period: {}", period);
            throw new IllegalArgumentException("Branch and Movie must be provided");
        }
        logger.info("Saving new screening period: {}", period);
        ScreeningPeriod savedPeriod = screeningPeriodRepository.save(period);
        return mapToDTO(savedPeriod);
    }

    public ScreeningPeriodDTO updateScreeningPeriod(Integer id, ScreeningPeriod period) {
        if (period.getStartDate().isAfter(period.getEndDate())) {
            logger.error("Invalid screening period: startDate {} is after endDate {}", period.getStartDate(), period.getEndDate());
            throw new IllegalArgumentException("Start date must be before or equal to end date");
        }
        Optional<ScreeningPeriod> existing = screeningPeriodRepository.findById(id);
        if (existing.isPresent()) {
            period.setPeriodID(id);
            if (period.getBranch() == null || period.getMovie() == null) {
                logger.error("Branch or Movie is null for screening period: {}", period);
                throw new IllegalArgumentException("Branch and Movie must be provided");
            }
            logger.info("Updating screening period with ID {}: {}", id, period);
            ScreeningPeriod updatedPeriod = screeningPeriodRepository.save(period);
            return mapToDTO(updatedPeriod);
        }
        logger.warn("Screening period with ID {} not found", id);
        return null;
    }

    public void deleteScreeningPeriod(Integer id) {
        if (!screeningPeriodRepository.existsById(id)) {
            logger.warn("Screening period with ID {} not found", id);
            return;
        }
        logger.info("Deleting screening period with ID: {}", id);
        screeningPeriodRepository.deleteById(id);
    }

    public ScreeningPeriodDTO mapToDTO(ScreeningPeriod period) {
        return new ScreeningPeriodDTO(
                period.getPeriodID(),
                period.getMovie() != null ? period.getMovie().getMovieId() : null,
                period.getMovie() != null ? period.getMovie().getTitle() : null,
                period.getBranch() != null ? period.getBranch().getBranchId() : null,
                period.getBranch() != null ? period.getBranch().getName() : null,
                period.getStartDate(),
                period.getEndDate()
        );
    }
    public boolean existsById(Integer id) {
        boolean exists = screeningPeriodRepository.existsById(id);
        logger.info("Checked existence of screening period with ID {}: {}", id, exists);
        return exists;
    }
}