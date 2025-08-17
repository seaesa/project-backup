package org.example.cimscinema.service;

import org.example.cimscinema.dto.ShowtimeDTO;
import org.example.cimscinema.entity.Auditorium;
import org.example.cimscinema.entity.ScreeningPeriod;
import org.example.cimscinema.entity.Showtimes;
import org.example.cimscinema.repository.AuditoriumRepository;
import org.example.cimscinema.repository.ScreeningPeriodRepository;
import org.example.cimscinema.repository.ShowtimesRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShowtimesService {
    @Autowired
    private ShowtimesRepository showtimesRepository;

    @Autowired
    private ScreeningPeriodRepository screeningPeriodRepository;

    @Autowired
    private AuditoriumRepository auditoriumRepository;

    public List<ShowtimeDTO> getAllShowtimes() {
        return showtimesRepository.findAllWithDetails()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<ShowtimeDTO> getShowtimesByMovieAndBranch(Integer movieId, Integer branchId) {
        return showtimesRepository
                .findByPeriod_Movie_MovieIdAndPeriod_Branch_BranchId(movieId, branchId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public List<ShowtimeDTO> getActiveShowtimes() {
        return showtimesRepository.findAllUpcomingShowtimes()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<ShowtimeDTO> getActiveShowtimesByMovieAndBranch(Integer movieId, Integer branchId) {
        return showtimesRepository
                .findUpcomingShowtimesByMovieAndBranch(movieId, branchId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }


    public ShowtimeDTO createShowtimes(ShowtimeDTO dto) {
        Showtimes entity = mapToEntity(dto);
        Showtimes saved = showtimesRepository.save(entity);
        return mapToDTO(saved);
    }

    public ShowtimeDTO updateShowtimes(Integer id, ShowtimeDTO dto) {
        Showtimes existing = showtimesRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Showtime not found: " + id));

        Showtimes updated = mapToEntity(dto);
        updated.setShowtimeID(existing.getShowtimeID());
        Showtimes saved = showtimesRepository.save(updated);
        return mapToDTO(saved);
    }

    public void deleteShowtimes(Integer id) {
        if (!showtimesRepository.existsById(id)) {
            throw new IllegalArgumentException("Showtime not found: " + id);
        }
        showtimesRepository.deleteById(id);
    }

    private ShowtimeDTO mapToDTO(Showtimes showtimes) {
        ShowtimeDTO dto = new ShowtimeDTO();
        dto.setShowtimeId(showtimes.getShowtimeID());
        dto.setShowDateTime(showtimes.getShowDateTime());
        dto.setStatus(showtimes.getStatus());
        dto.setEndTime(showtimes.getEndTime());

        if (showtimes.getPeriod() != null) {
            var period = showtimes.getPeriod();
            dto.setPeriodId(period.getPeriodID());
            if (period.getMovie() != null)
                dto.setMovieTitle(period.getMovie().getTitle());
            if (period.getBranch() != null)
                dto.setBranchName(period.getBranch().getName());
            dto.setMovieId(period.getMovie().getMovieId());
            dto.setBranchId(period.getBranch().getBranchId().intValue());
        }

        if (showtimes.getAuditorium() != null) {
            dto.setAuditoriumId(showtimes.getAuditorium().getAuditoriumID());
            dto.setAuditoriumName(showtimes.getAuditorium().getName());
        }

        return dto;
    }

    private Showtimes mapToEntity(ShowtimeDTO dto) {
        ScreeningPeriod period = screeningPeriodRepository.findById(dto.getPeriodId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy lịch chiếu với ID: " + dto.getPeriodId()));

        Auditorium auditorium = auditoriumRepository.findById(dto.getAuditoriumId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid auditoriumId"));

        Showtimes showtimes = new Showtimes();
        showtimes.setPeriod(period);
        showtimes.setAuditorium(auditorium);
        showtimes.setShowDateTime(dto.getShowDateTime());
        showtimes.setStatus(dto.getStatus() != null ? dto.getStatus() : "Đang chiếu");

        int duration = period.getMovie().getDuration(); // phút
        LocalDateTime endTime = dto.getShowDateTime().plusMinutes(duration + 15);
        showtimes.setEndTime(endTime);

        return showtimes;
    }
}