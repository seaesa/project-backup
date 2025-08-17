package org.example.cimscinema.controller;

import org.example.cimscinema.dto.TicketRequestDTO;
import org.example.cimscinema.entity.Ticket;
import org.example.cimscinema.service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @PostMapping
    public ResponseEntity<Ticket> createTicket(@RequestBody TicketRequestDTO ticketRequest) {
        Ticket ticket = ticketService.createTicket(ticketRequest);
        return ResponseEntity.ok(ticket);
    }

    @PutMapping("/{ticketId}/transaction")
    public ResponseEntity<Void> updateTransactionId(@PathVariable Integer ticketId, @RequestBody TransactionUpdateRequest request) {
        ticketService.updateTransactionId(ticketId, request.getOrderCode());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/status")
    public ResponseEntity<Void> updateTicketStatus(@RequestBody StatusUpdateRequest request) {
        ticketService.updateTicketStatus(request.getOrderCode(), request.getStatus());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/ticket-history/{accountId}")
    public ResponseEntity<List<Map<String, Object>>> getTicketHistory(@PathVariable Integer accountId) {
        List<Map<String, Object>> ticketHistory = ticketService.getTicketsByAccountId(accountId);
        return ResponseEntity.ok(ticketHistory);
    }
}

class TransactionUpdateRequest {
    private String orderCode;
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
}

class StatusUpdateRequest {
    private String orderCode;
    private String status;
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

//duy