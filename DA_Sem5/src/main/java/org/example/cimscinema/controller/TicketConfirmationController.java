package org.example.cimscinema.controller;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.TicketConfirmationDTO;
import org.example.cimscinema.service.TicketConfirmationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ticket-confirmations")
@RequiredArgsConstructor
public class TicketConfirmationController {

    private final TicketConfirmationService ticketConfirmationService;

    // API lấy danh sách vé
    @GetMapping
    public ResponseEntity<List<TicketConfirmationDTO>> getAllTickets() {
        List<TicketConfirmationDTO> tickets = ticketConfirmationService.getAllTickets();
        return ResponseEntity.ok(tickets);
    }

    // API lấy vé theo ID
    @GetMapping("/{id}")
    public ResponseEntity<TicketConfirmationDTO> getTicketById(@PathVariable Integer id) {
        return ticketConfirmationService.getTicketById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // API xác nhận vé
    @PutMapping("/{id}/confirm")
    public ResponseEntity<TicketConfirmationDTO> confirmTicket(@PathVariable Integer id) {
        try {
            TicketConfirmationDTO confirmedTicket = ticketConfirmationService.confirmTicket(id);
            return ResponseEntity.ok(confirmedTicket);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // API lấy danh sách trạng thái vé
    @GetMapping("/statuses")
    public ResponseEntity<List<String>> getTicketStatuses() {
        List<String> statuses = ticketConfirmationService.getDistinctStatuses();
        return ResponseEntity.ok(statuses);
    }
}
