package org.example.cimscinema.service;

import org.example.cimscinema.dto.SeatDTO;
import org.example.cimscinema.entity.Auditorium;
import org.example.cimscinema.entity.BookedSeat;
import org.example.cimscinema.entity.Seat;
import org.example.cimscinema.repository.BookedSeatRepository;
import org.example.cimscinema.repository.SeatRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SeatService {
    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private BookedSeatRepository bookedSeatRepository;

    @Autowired
    private AuditoriumService auditoriumService;

    public List<SeatDTO> getAllSeats() {
        List<Seat> seats = seatRepository.findAll();
        return seats.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<SeatDTO> getSeatsByAuditoriumId(Integer auditoriumId, Integer showtimeId) {
        return seatRepository.findByAuditoriumId(auditoriumId, showtimeId);
    }

    public List<SeatDTO> getSeatsByShowtimeId(Integer showtimeId) {
        return seatRepository.findSeatsByShowtimeId(showtimeId);
    }

    public SeatDTO createSeat(Integer auditoriumId, Seat seat) {
        Auditorium auditorium = auditoriumService.getAuditoriumEntityById(auditoriumId)
                .orElseThrow(() -> new IllegalArgumentException("Phòng chiếu không tồn tại"));
        if (seat.getSeatType() == null || seat.getSeatType().getTypeId() == null) {
            throw new IllegalArgumentException("Loại ghế không được để trống");
        }
        seat.setAuditorium(auditorium);
        Seat savedSeat = seatRepository.save(seat);
        return convertToDTO(savedSeat);
    }

    public SeatDTO updateSeatAvailability(Integer seatId, Boolean isAvailable, Integer showtimeId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new IllegalArgumentException("Ghế không tồn tại với ID: " + seatId));

        if (seat.getSeatType().getTypeName().equalsIgnoreCase("Pair") && seat.getPairGroupId() != null) {
            List<Seat> pairSeats = seatRepository.findAll().stream()
                    .filter(s -> seat.getPairGroupId().equals(s.getPairGroupId()))
                    .collect(Collectors.toList());

            for (Seat pairSeat : pairSeats) {
                BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(pairSeat.getSeatId(), showtimeId)
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy BookedSeat với seatId: " + pairSeat.getSeatId() + " và showtimeId: " + showtimeId));
                bookedSeat.setIsAvailable(isAvailable);
                bookedSeatRepository.save(bookedSeat);
            }

            BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(seatId, showtimeId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy BookedSeat với seatId: " + seatId));
            return convertToDTO(seat, bookedSeat.getIsAvailable());
        } else {
            BookedSeat bookedSeat = bookedSeatRepository.findBySeatIdAndShowtimeId(seatId, showtimeId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy BookedSeat với seatId: " + seatId + " và showtimeId: " + showtimeId));
            bookedSeat.setIsAvailable(isAvailable);
            bookedSeatRepository.save(bookedSeat);
            return convertToDTO(seat, bookedSeat.getIsAvailable());
        }
    }

    private SeatDTO convertToDTO(Seat seat) {
        return convertToDTO(seat, true); // Mặc định isAvailable = true nếu không có showtimeId
    }

    private SeatDTO convertToDTO(Seat seat, Boolean isAvailable) {
        return new SeatDTO(
                seat.getSeatId(),
                seat.getAuditorium().getAuditoriumID(),
                seat.getSeatType().getTypeId(),
                seat.getSeatType().getTypeName(),
                seat.getSeatNumber(),
                seat.getSeatRow(),
                seat.getSeatColumn(),
                seat.getPairGroupId(),
                isAvailable
        );
    }
}