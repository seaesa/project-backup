package org.example.cimscinema.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class SeatReleaseScheduler {

    @Autowired
    private TicketService ticketService;

    @Scheduled(fixedRate = 60000) // Chạy mỗi phút
    public void checkAndReleaseExpiredSeats() {
        System.out.println("Kiểm tra và hoàn ghế hết hạn...");
        ticketService.releaseExpiredSeats();
    }
}