package org.example.cimscinema.service;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.TicketConfirmationDTO;
import org.example.cimscinema.entity.Ticket;
import org.example.cimscinema.repository.TicketConfirmationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TicketConfirmationService {

    private final TicketConfirmationRepository ticketConfirmationRepository;

    // Lấy danh sách vé (dưới dạng DTO)
    public List<TicketConfirmationDTO> getAllTickets() {
        return ticketConfirmationRepository.findAllTickets();
    }

    // Lấy vé chi tiết theo ID
    public Optional<TicketConfirmationDTO> getTicketById(Integer ticketId) {
        return ticketConfirmationRepository.findTicketById(ticketId);
    }

    // Xác nhận vé (cập nhật trạng thái thành 'Confirmed')
    public TicketConfirmationDTO confirmTicket(Integer ticketId) {
        Ticket ticket = ticketConfirmationRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        ticket.setStatus("Confirmed");
        Ticket saved = ticketConfirmationRepository.save(ticket);

        // Lấy tên khách hàng
        String fullName = saved.getAccount() != null ? saved.getAccount().getFullName() : null;
        String phoneNumber = saved.getAccount() != null ? saved.getAccount().getPhoneNumber() : null;

        // Lấy mã ghế
        String seatCode = saved.getSeat() != null ? saved.getSeat().getSeatNumber() : null;

        // Lấy thông tin suất chiếu (thời gian chiếu)
        LocalDateTime showDateTime = null;
        if (saved.getShowtimes() != null) {
            showDateTime = saved.getShowtimes().getShowDateTime();
        }

        // Lấy tên phim
        String movieTitle = null;
        if (saved.getShowtimes() != null && saved.getShowtimes().getPeriod() != null
                && saved.getShowtimes().getPeriod().getMovie() != null) {
            movieTitle = saved.getShowtimes().getPeriod().getMovie().getTitle();
        }

        // Lấy tên phòng chiếu
        String auditoriumName = null;
        if (saved.getShowtimes() != null && saved.getShowtimes().getAuditorium() != null) {
            auditoriumName = saved.getShowtimes().getAuditorium().getName();
        }

        return new TicketConfirmationDTO(
                saved.getTicketId(),
                saved.getAccountId(),
                fullName,
                phoneNumber,
                saved.getShowtimeId(),
                showDateTime,
                movieTitle,
                auditoriumName,
                saved.getSeatId(),
                seatCode,
                saved.getComboId(),
                saved.getTotalPrice(),
                saved.getTicketCode(),
                saved.getStatus(),
                saved.getTransactionId(),
                saved.getCreatedAt()
        );
    }



    // Lấy danh sách trạng thái vé khác nhau để filter
    public List<String> getDistinctStatuses() {
        return ticketConfirmationRepository.findDistinctStatuses();
    }
}
