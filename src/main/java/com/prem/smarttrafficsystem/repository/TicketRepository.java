package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Ticket;
import com.prem.smarttrafficsystem.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketId(String ticketId);
    List<Ticket> findByUser(User user);
}
