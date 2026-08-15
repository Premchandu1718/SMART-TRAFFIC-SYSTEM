package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Incident;
import com.prem.smarttrafficsystem.entity.IncidentStatus;
import com.prem.smarttrafficsystem.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends JpaRepository<Incident, Long> {
    Optional<Incident> findByIncidentId(String incidentId);
    List<Incident> findByStatus(IncidentStatus status);
    List<Incident> findByReportedBy(User reportedBy);
}
