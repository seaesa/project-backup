package org.example.cimscinema.controller;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.TicketDiscountDTO;
import org.example.cimscinema.entity.TicketDiscount;
import org.example.cimscinema.repository.TicketDiscountRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/ticket-discounts")
@RequiredArgsConstructor
public class TicketDiscountController {
    private final TicketDiscountRepository ticketDiscountRepository;

    @PostMapping
    @Transactional
    public ResponseEntity<?> createTicketDiscount(@RequestBody TicketDiscountDTO dto) {
        TicketDiscount ticketDiscount = new TicketDiscount();
        ticketDiscount.setTicketId(dto.getTicketId());
        ticketDiscount.setDiscountId(dto.getDiscountId());
        ticketDiscount.setDiscountAmount(BigDecimal.valueOf(dto.getDiscountAmount()));
        ticketDiscountRepository.save(ticketDiscount);
        return ResponseEntity.ok().build();
    }
}