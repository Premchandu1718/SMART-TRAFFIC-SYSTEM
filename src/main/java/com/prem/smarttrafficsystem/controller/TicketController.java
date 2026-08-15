package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.ticket.BookTicketRequest;
import com.prem.smarttrafficsystem.dto.ticket.TicketResponse;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.TicketService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/my")
    public ResponseEntity<List<TicketResponse>> getMyTickets(@AuthenticationPrincipal UserDetailsImpl principal,
                                                                @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ticketService.getMyTickets(principal.getUser().getId(), status));
    }

    @PostMapping
    public ResponseEntity<TicketResponse> bookTicket(@AuthenticationPrincipal UserDetailsImpl principal,
                                                       @RequestBody BookTicketRequest request) {
        return ResponseEntity.status(201).body(ticketService.bookTicket(principal.getUser().getId(), request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> getTicket(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicket(id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<TicketResponse> cancelTicket(@AuthenticationPrincipal UserDetailsImpl principal,
                                                         @PathVariable Long id) {
        return ResponseEntity.ok(ticketService.cancelTicket(principal.getUser().getId(), id));
    }
}
