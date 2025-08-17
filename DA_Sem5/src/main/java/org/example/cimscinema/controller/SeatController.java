package org.example.cimscinema.controller;

import org.example.cimscinema.dto.SeatDTO;
import org.example.cimscinema.entity.BookedSeat;
import org.example.cimscinema.entity.Seat;
import org.example.cimscinema.repository.BookedSeatRepository;
import org.example.cimscinema.repository.SeatRepository;
import org.example.cimscinema.repository.TicketRepository;
import org.example.cimscinema.service.SeatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/seats")
public class SeatController {
    @Autowired
    private SeatService seatService;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private BookedSeatRepository bookedSeatRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @GetMapping
    public ResponseEntity<List<SeatDTO>> getAllSeats() {
        try {
            List<SeatDTO> seats = seatService.getAllSeats();
            return new ResponseEntity<>(seats, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/auditorium/{auditoriumId}")
    public ResponseEntity<List<SeatDTO>> getSeatsByAuditoriumId(@PathVariable Integer auditoriumId, @RequestParam(required = false) Integer showtimeId) {
        try {
            List<SeatDTO> seats = seatService.getSeatsByAuditoriumId(auditoriumId, showtimeId);
            return new ResponseEntity<>(seats, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/available")
    public ResponseEntity<List<SeatDTO>> getSeatsByShowtime(@RequestParam Integer showtimeId) {
        try {
            List<SeatDTO> seatDTOs = seatService.getSeatsByShowtimeId(showtimeId);
            return ResponseEntity.ok(seatDTOs);
        } catch (Exception e) {
            System.err.println("Lỗi khi lấy danh sách ghế khả dụng: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{seatId}/availability")
    public ResponseEntity<SeatDTO> updateSeatAvailability(@PathVariable Integer seatId, @RequestBody Boolean isAvailable, @RequestParam Integer showtimeId) {
        try {
            SeatDTO updated = seatService.updateSeatAvailability(seatId, isAvailable, showtimeId);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            System.err.println("Lỗi yêu cầu: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            System.err.println("Lỗi server: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}