package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.bus.RouteStopResponse;
import com.prem.smarttrafficsystem.dto.ticket.BookTicketRequest;
import com.prem.smarttrafficsystem.dto.ticket.TicketResponse;
import com.prem.smarttrafficsystem.dto.ticket.TicketRouteSummary;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.BusRouteRepository;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.TicketRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final BusRouteRepository busRouteRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final Random random = new Random();

    public TicketService(TicketRepository ticketRepository,
                          BusRouteRepository busRouteRepository,
                          UserRepository userRepository,
                          NotificationRepository notificationRepository) {
        this.ticketRepository = ticketRepository;
        this.busRouteRepository = busRouteRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<TicketResponse> getMyTickets(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        return ticketRepository.findByUser(user).stream()
                .filter(t -> status == null || t.getStatus().name().equalsIgnoreCase(status))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::toResponse)
                .toList();
    }

    public TicketResponse bookTicket(Long userId, BookTicketRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        BusRoute route = busRouteRepository.findById(request.getRouteId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found"));

        Ticket ticket = new Ticket();
        ticket.setTicketId(generateTicketId());
        ticket.setUser(user);
        ticket.setRoute(route);
        ticket.setFromLocation(request.getFrom());
        ticket.setToLocation(request.getTo());
        ticket.setJourneyDate(request.getJourneyDate());
        ticket.setDepartureTime(request.getDepartureTime());
        ticket.setSeatNumber(request.getSeatNumber());
        if (request.getSeatType() != null) ticket.setSeatType(SeatType.valueOf(request.getSeatType().toUpperCase()));
        ticket.setPassengerName(request.getPassengerName());
        ticket.setPassengerPhone(request.getPassengerPhone());
        ticket.setFare(BigDecimal.valueOf(route.getFare() > 0 ? route.getFare() : 20));
        ticket.setQrCode(generateQrCode());

        Ticket saved = ticketRepository.save(ticket);

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Ticket Booked!");
        notification.setMessage(route.getName() + " — " + request.getFrom() + " to " + request.getTo()
                + " on " + request.getJourneyDate());
        notification.setType(NotificationType.TICKET);
        notification.setRelatedId(String.valueOf(saved.getId()));
        notificationRepository.save(notification);

        return toResponse(saved);
    }

    public TicketResponse cancelTicket(Long userId, Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .filter(t -> t.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        if (ticket.getStatus() != TicketStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot cancel this ticket");
        }

        ticket.setStatus(TicketStatus.CANCELLED);
        ticket.setCancelledAt(LocalDateTime.now());
        ticket.setRefundStatus(RefundStatus.PENDING);

        return toResponse(ticketRepository.save(ticket));
    }

    public TicketResponse getTicket(Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        return toResponse(ticket);
    }

    private String generateTicketId() {
        String rand = Long.toString(Math.abs(random.nextLong()), 36).toUpperCase();
        String suffix = rand.length() >= 8 ? rand.substring(0, 8) : rand;
        return "TKT-" + System.currentTimeMillis() + "-" + suffix;
    }

    private String generateQrCode() {
        String rand = Long.toString(Math.abs(random.nextLong()), 36).toUpperCase();
        String suffix = rand.length() >= 8 ? rand.substring(0, 8) : rand;
        return "QR-" + System.currentTimeMillis() + "-" + suffix;
    }

    private TicketResponse toResponse(Ticket ticket) {
        BusRoute route = ticket.getRoute();
        List<RouteStopResponse> stops = route.getStops().stream()
                .map(s -> new RouteStopResponse(s.getId(), s.getName(), s.getCoordinates().getLat(),
                        s.getCoordinates().getLng(), s.getDwellTime(), s.getStopOrder()))
                .toList();
        TicketRouteSummary routeSummary = new TicketRouteSummary(route.getId(), route.getName(), route.getRouteId(), stops);

        return new TicketResponse(
                ticket.getId(), ticket.getTicketId(), routeSummary, ticket.getFromLocation(), ticket.getToLocation(),
                ticket.getJourneyDate(), ticket.getDepartureTime(), ticket.getSeatNumber(),
                ticket.getSeatType().name(), ticket.getPassengerName(), ticket.getPassengerPhone(),
                ticket.getFare(), ticket.getStatus().name(), ticket.getPaymentStatus().name(), ticket.getQrCode(),
                ticket.getCancelledAt(), ticket.getRefundStatus().name(), ticket.getCreatedAt()
        );
    }
}
